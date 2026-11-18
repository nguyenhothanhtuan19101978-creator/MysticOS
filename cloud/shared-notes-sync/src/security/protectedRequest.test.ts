import { describe, expect, it } from "vitest";
import {
  authenticateProtectedRequest,
  MAX_PROTECTED_REQUEST_BODY_BYTES,
  PROTECTED_REQUEST_HEADERS,
} from "./protectedRequest";
import { canonicalizeDeviceRequest } from "./deviceRequestSignature";
import type { ChallengeD1Database } from "./challengeStore";

const deviceId = "123e4567-e89b-42d3-a456-426614174000";
const challengeId = "123e4567-e89b-42d3-a456-426614174001";
const nonce = "A".repeat(43);
const now = new Date("2026-11-19T00:00:00.000Z");

function makeDb(publicJwk: JsonWebKey) {
  let consumed = false;
  const calls: string[] = [];
  const db: ChallengeD1Database = {
    prepare(sql: string) {
      calls.push(sql);
      return {
        bind() {
          return {
            async first<T>() {
              if (sql.includes("SELECT d.signing_public_jwk")) {
                return { signing_public_jwk: JSON.stringify(publicJwk) } as T;
              }
              if (sql.includes("UPDATE challenges")) {
                if (consumed) return null;
                consumed = true;
                return { id: challengeId } as T;
              }
              throw new Error("Unexpected SQL.");
            },
          };
        },
      };
    },
  };
  return { db, calls };
}

async function signedRequest(
  bodyText: string,
  path = "/v1/sync/push?batch=1",
  method: "POST" | "GET" = "POST",
) {
  const pair = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["sign", "verify"],
  );
  const publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
  const bodyBytes = new TextEncoder().encode(bodyText);
  const digest = await crypto.subtle.digest("SHA-256", bodyBytes);
  const bodySha256Hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  const timestampUnixSeconds = Math.floor(now.getTime() / 1000);
  const canonical = canonicalizeDeviceRequest({
    method,
    pathAndQuery: path,
    timestampUnixSeconds,
    challengeId,
    nonceBase64Url: nonce,
    bodySha256Hex,
  });
  const signature = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    pair.privateKey,
    new TextEncoder().encode(canonical),
  );
  let binary = "";
  for (const byte of new Uint8Array(signature)) binary += String.fromCharCode(byte);
  const signatureBase64Url = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  const headers = new Headers({
    ...(method === "POST" ? { "content-type": "application/json" } : {}),
    [PROTECTED_REQUEST_HEADERS.deviceId]: deviceId,
    [PROTECTED_REQUEST_HEADERS.challengeId]: challengeId,
    [PROTECTED_REQUEST_HEADERS.timestamp]: String(timestampUnixSeconds),
    [PROTECTED_REQUEST_HEADERS.nonce]: nonce,
    [PROTECTED_REQUEST_HEADERS.signature]: signatureBase64Url,
  });
  return {
    publicJwk,
    request: new Request(`https://hub.test${path}`, {
      method,
      headers,
      ...(method === "POST" ? { body: bodyBytes } : {}),
    }),
    bodyBytes,
  };
}

describe("protected request authentication adapter", () => {
  it("hashes the exact raw body, verifies its signature and returns those same bytes", async () => {
    const signed = await signedRequest('{"schemaVersion":1,"operations":[]}');
    const { db, calls } = makeDb(signed.publicJwk);

    const result = await authenticateProtectedRequest(signed.request, db, now);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.rawBody).toEqual(signed.bodyBytes);
    expect(result.request.pathAndQuery).toBe("/v1/sync/push?batch=1");
    expect(result.request.bodySha256Hex).toMatch(/^[0-9a-f]{64}$/);
    expect(calls).toHaveLength(2);
  });

  it("rejects a body changed after challenge/signature creation without consuming the challenge", async () => {
    const signed = await signedRequest('{"value":"original"}');
    const changed = new Request(signed.request.url, {
      method: "POST",
      headers: signed.request.headers,
      body: '{"value":"changed"}',
    });
    const { db, calls } = makeDb(signed.publicJwk);

    const result = await authenticateProtectedRequest(changed, db, now);
    expect(result).toMatchObject({ ok: false, status: 401, code: "DEVICE_AUTH_REQUIRED" });
    expect(calls).toHaveLength(1);
  });

  it("rejects replay after one-time challenge consumption", async () => {
    const signed = await signedRequest('{"value":1}');
    const { db } = makeDb(signed.publicJwk);

    const first = await authenticateProtectedRequest(signed.request, db, now);
    expect(first.ok).toBe(true);
    const replay = await authenticateProtectedRequest(new Request(signed.request.url, {
      method: "POST",
      headers: signed.request.headers,
      body: '{"value":1}',
    }), db, now);
    expect(replay).toMatchObject({ ok: false, status: 401, code: "DEVICE_AUTH_REQUIRED" });
  });

  it("rejects unsupported paths and missing authentication headers", async () => {
    const signed = await signedRequest('{"value":1}', "/v1/admin");
    const { db } = makeDb(signed.publicJwk);
    await expect(authenticateProtectedRequest(signed.request, db, now))
      .resolves.toMatchObject({ ok: false, status: 400, code: "INVALID_TARGET" });

    const missing = new Request("https://hub.test/v1/sync/push", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    });
    await expect(authenticateProtectedRequest(missing, db, now))
      .resolves.toMatchObject({ ok: false, status: 401, code: "DEVICE_AUTH_REQUIRED" });
  });

  it("enforces the contract request-body size before database access", async () => {
    const pair = await crypto.subtle.generateKey(
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["sign", "verify"],
    );
    const publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
    const { db, calls } = makeDb(publicJwk);
    const oversized = new Request("https://hub.test/v1/sync/push", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        [PROTECTED_REQUEST_HEADERS.deviceId]: deviceId,
        [PROTECTED_REQUEST_HEADERS.challengeId]: challengeId,
        [PROTECTED_REQUEST_HEADERS.timestamp]: String(Math.floor(now.getTime() / 1000)),
        [PROTECTED_REQUEST_HEADERS.nonce]: nonce,
        [PROTECTED_REQUEST_HEADERS.signature]: "B".repeat(86),
      },
      body: new Uint8Array(MAX_PROTECTED_REQUEST_BODY_BYTES + 1),
    });
    await expect(authenticateProtectedRequest(oversized, db, now))
      .resolves.toMatchObject({ ok: false, status: 413, code: "REQUEST_TOO_LARGE" });
    expect(calls).toHaveLength(0);
  });
  it("authenticates GET Pull against the exact query string and empty-body hash", async () => {
    const path = "/v1/sync/pull?cursor=opaque%2Fvalue&limit=25";
    const signed = await signedRequest("", path, "GET");
    const { db, calls } = makeDb(signed.publicJwk);

    const result = await authenticateProtectedRequest(signed.request, db, now);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.request.method).toBe("GET");
      expect(result.request.pathAndQuery).toBe(path);
      expect(result.request.rawBody).toEqual(new Uint8Array());
    }
    expect(calls).toHaveLength(2);

    const alteredQuery = new Request("https://hub.test/v1/sync/pull?cursor=opaque%2Fvalue&limit=26", {
      method: "GET",
      headers: signed.request.headers,
    });
    const { db: alteredDb, calls: alteredCalls } = makeDb(signed.publicJwk);
    await expect(authenticateProtectedRequest(alteredQuery, alteredDb, now))
      .resolves.toMatchObject({ ok: false, status: 401, code: "DEVICE_AUTH_REQUIRED" });
    expect(alteredCalls).toHaveLength(1);
  });

  it("rejects malformed and duplicate authentication headers before database access", async () => {
    const signed = await signedRequest('{"value":1}');
    const duplicateHeaders = new Headers(signed.request.headers);
    duplicateHeaders.append(PROTECTED_REQUEST_HEADERS.deviceId, deviceId);
    const duplicate = new Request(signed.request.url, {
      method: "POST",
      headers: duplicateHeaders,
      body: '{"value":1}',
    });
    const { db, calls } = makeDb(signed.publicJwk);
    await expect(authenticateProtectedRequest(duplicate, db, now))
      .resolves.toMatchObject({ ok: false, status: 401, code: "DEVICE_AUTH_REQUIRED" });
    expect(calls).toHaveLength(0);

    const malformedHeaders = new Headers(signed.request.headers);
    malformedHeaders.set(PROTECTED_REQUEST_HEADERS.timestamp, " 1700000000");
    const malformed = new Request(signed.request.url, {
      method: "POST",
      headers: malformedHeaders,
      body: '{"value":1}',
    });
    await expect(authenticateProtectedRequest(malformed, db, now))
      .resolves.toMatchObject({ ok: false, status: 401, code: "DEVICE_AUTH_REQUIRED" });
    expect(calls).toHaveLength(0);
  });

  it("maps authentication infrastructure errors to retryable HUB_UNAVAILABLE", async () => {
    const signed = await signedRequest('{"value":1}');
    const unavailableDb = {
      prepare() {
        throw new Error("synthetic database outage");
      },
    } as unknown as ChallengeD1Database;

    await expect(authenticateProtectedRequest(signed.request, unavailableDb, now))
      .resolves.toMatchObject({
        ok: false,
        status: 503,
        code: "HUB_UNAVAILABLE",
        retryable: true,
      });
  });

  it("returns the documented media-type error before reading the request body", async () => {
    const signed = await signedRequest('{"value":1}');
    const headers = new Headers(signed.request.headers);
    headers.set("content-type", "text/plain");
    const invalid = new Request(signed.request.url, {
      method: "POST",
      headers,
      body: '{"value":1}',
    });
    const { db, calls } = makeDb(signed.publicJwk);
    await expect(authenticateProtectedRequest(invalid, db, now))
      .resolves.toMatchObject({ ok: false, status: 415, code: "UNSUPPORTED_MEDIA_TYPE" });
    expect(calls).toHaveLength(0);
  });

});