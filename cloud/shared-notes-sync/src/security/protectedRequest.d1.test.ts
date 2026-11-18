import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import { issueDeviceChallenge } from "./challengeStore";
import { canonicalizeDeviceRequest } from "./deviceRequestSignature";
import {
  authenticateProtectedRequest,
  PROTECTED_REQUEST_HEADERS,
} from "./protectedRequest";

interface TestD1Statement {
  bind(...values: unknown[]): TestD1Statement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
}
interface TestD1Database {
  prepare(query: string): TestD1Statement;
}

const db = (env as unknown as { DB: TestD1Database }).DB;
const deviceId = "123e4567-e89b-42d3-a456-426614174000";
const workspaceId = "123e4567-e89b-42d3-a456-426614174010";
const fixedNow = new Date("2026-11-19T00:00:00.000Z");

async function seedDevice(publicJwk: JsonWebKey, status: "approved" | "revoked" = "approved") {
  await db.prepare("DELETE FROM challenges").run();
  await db.prepare("DELETE FROM devices").run();
  await db.prepare("DELETE FROM workspaces").run();
  await db.prepare(
    "INSERT INTO workspaces (id, schema_version, status, data_mode, created_at) VALUES (?, 1, 'active', 'synthetic-plaintext-v1', ?)",
  ).bind(workspaceId, fixedNow.toISOString()).run();
  await db.prepare(
    `INSERT INTO devices (
      id, workspace_id, status, role, signing_public_jwk, ecdh_public_jwk,
      signing_key_id, ecdh_key_id, created_at, approved_at, revoked_at
    ) VALUES (?, ?, ?, 'admin', ?, '{}', 'signing-key-1', 'ecdh-key-1', ?, ?, ?)`,
  ).bind(
    deviceId,
    workspaceId,
    status,
    JSON.stringify(publicJwk),
    fixedNow.toISOString(),
    status === "approved" ? fixedNow.toISOString() : null,
    status === "revoked" ? fixedNow.toISOString() : null,
  ).run();
}

async function buildSignedRequest(
  bodyText: string,
  privateKey: CryptoKey,
  pathAndQuery: string,
) {
  const bodyBytes = new TextEncoder().encode(bodyText);
  const digest = await crypto.subtle.digest("SHA-256", bodyBytes);
  const bodySha256Hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  const challenge = await issueDeviceChallenge(db, {
    deviceId,
    method: "POST",
    pathAndQuery,
    bodySha256Hex,
    now: fixedNow,
  });
  const timestampUnixSeconds = Math.floor(fixedNow.getTime() / 1000);
  const canonical = canonicalizeDeviceRequest({
    method: "POST",
    pathAndQuery,
    timestampUnixSeconds,
    challengeId: challenge.challengeId,
    nonceBase64Url: challenge.nonceBase64Url,
    bodySha256Hex,
  });
  const signature = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    privateKey,
    new TextEncoder().encode(canonical),
  );
  let binary = "";
  for (const byte of new Uint8Array(signature)) binary += String.fromCharCode(byte);
  const signatureBase64Url = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  const headers = new Headers({
    "content-type": "application/json",
    [PROTECTED_REQUEST_HEADERS.deviceId]: deviceId,
    [PROTECTED_REQUEST_HEADERS.challengeId]: challenge.challengeId,
    [PROTECTED_REQUEST_HEADERS.timestamp]: String(timestampUnixSeconds),
    [PROTECTED_REQUEST_HEADERS.nonce]: challenge.nonceBase64Url,
    [PROTECTED_REQUEST_HEADERS.signature]: signatureBase64Url,
  });
  return {
    bodyBytes,
    headers,
    request: () => new Request(`https://hub.test${pathAndQuery}`, {
      method: "POST",
      headers,
      body: bodyBytes,
    }),
  };
}

describe("protected request adapter against local Cloudflare D1 runtime", () => {
  beforeEach(async () => {
    await db.prepare("DELETE FROM challenges").run();
    await db.prepare("DELETE FROM devices").run();
    await db.prepare("DELETE FROM workspaces").run();
  });

  it("authenticates the actual request bytes and consumes the challenge exactly once", async () => {
    const pair = await crypto.subtle.generateKey(
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["sign", "verify"],
    );
    const publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
    await seedDevice(publicJwk);
    const signed = await buildSignedRequest('{"schemaVersion":1,"operations":[]}', pair.privateKey, "/v1/sync/push?batch=1");

    const result = await authenticateProtectedRequest(signed.request(), db, fixedNow);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.request.rawBody).toEqual(signed.bodyBytes);

    const replay = await authenticateProtectedRequest(signed.request(), db, fixedNow);
    expect(replay).toMatchObject({ ok: false, status: 401, code: "DEVICE_AUTH_REQUIRED" });
  });

  it("rejects a changed raw body without consuming the original challenge", async () => {
    const pair = await crypto.subtle.generateKey(
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["sign", "verify"],
    );
    const publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
    await seedDevice(publicJwk);
    const signed = await buildSignedRequest('{"value":"original"}', pair.privateKey, "/v1/sync/push");

    const tampered = new Request("https://hub.test/v1/sync/push", {
      method: "POST",
      headers: signed.headers,
      body: '{"value":"tampered"}',
    });
    const rejected = await authenticateProtectedRequest(tampered, db, fixedNow);
    expect(rejected).toMatchObject({ ok: false, status: 401, code: "DEVICE_AUTH_REQUIRED" });

    const retryOriginal = await authenticateProtectedRequest(signed.request(), db, fixedNow);
    expect(retryOriginal.ok).toBe(true);
  });

  it("rejects a device revoked after challenge issuance", async () => {
    const pair = await crypto.subtle.generateKey(
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["sign", "verify"],
    );
    const publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
    await seedDevice(publicJwk);
    const signed = await buildSignedRequest('{"value":1}', pair.privateKey, "/v1/sync/push");
    await db.prepare(
      "UPDATE devices SET status = 'revoked', revoked_at = ? WHERE id = ?",
    ).bind(fixedNow.toISOString(), deviceId).run();

    const result = await authenticateProtectedRequest(signed.request(), db, fixedNow);
    expect(result).toMatchObject({ ok: false, status: 401, code: "DEVICE_AUTH_REQUIRED" });
    const challenge = await db.prepare(
      "SELECT consumed_at FROM challenges WHERE id = ?",
    ).bind(signed.headers.get(PROTECTED_REQUEST_HEADERS.challengeId)).first<{ consumed_at: string | null }>();
    expect(challenge?.consumed_at).toBeNull();
  });
});
