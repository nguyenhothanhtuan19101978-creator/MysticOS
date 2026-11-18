import { describe, expect, it } from "vitest";
import {
  authenticateDeviceRequest,
  type AuthenticateDeviceRequestInput,
} from "./authenticateDeviceRequest";
import { canonicalizeDeviceRequest } from "./deviceRequestSignature";
import type { ChallengeD1Database } from "./challengeStore";

const deviceId = "123e4567-e89b-42d3-a456-426614174000";
const challengeId = "123e4567-e89b-42d3-a456-426614174001";
const nonceBase64Url = "A".repeat(43);
const bodySha256Hex = "a".repeat(64);
const now = new Date("2026-11-18T04:00:00.000Z");

function makeDb(publicJwk: JsonWebKey | null, approved = true) {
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
                return (approved && publicJwk
                  ? { signing_public_jwk: JSON.stringify(publicJwk) }
                  : null) as T | null;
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

async function createSignedInput(): Promise<{
  input: AuthenticateDeviceRequestInput;
  publicJwk: JsonWebKey;
}> {
  const pair = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["sign", "verify"],
  );
  const publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
  const input: AuthenticateDeviceRequestInput = {
    deviceId,
    method: "POST",
    pathAndQuery: "/v1/sync/push",
    timestampUnixSeconds: Math.floor(now.getTime() / 1000),
    challengeId,
    nonceBase64Url,
    bodySha256Hex,
    signatureBase64Url: "",
    now,
  };
  const canonical = canonicalizeDeviceRequest({
    method: input.method,
    pathAndQuery: input.pathAndQuery,
    timestampUnixSeconds: input.timestampUnixSeconds,
    challengeId: input.challengeId,
    nonceBase64Url: input.nonceBase64Url,
    bodySha256Hex: input.bodySha256Hex,
  });
  const signature = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    pair.privateKey,
    new TextEncoder().encode(canonical),
  );
  let binary = "";
  for (const byte of new Uint8Array(signature)) binary += String.fromCharCode(byte);
  input.signatureBase64Url = btoa(binary)
    .replace(/\\+/g, "-")
    .replace(/\\//g, "_")
    .replace(/=+$/g, "");
  return { input, publicJwk };
}

describe("composed device request authentication", () => {
  it("verifies the stored device key before atomically consuming its challenge", async () => {
    const { input, publicJwk } = await createSignedInput();
    const { db, calls } = makeDb(publicJwk);

    await expect(authenticateDeviceRequest(db, input)).resolves.toBe(true);
    expect(calls).toHaveLength(2);
    expect(calls[0]).toContain("d.status = 'approved'");
    expect(calls[1]).toContain("consumed_at IS NULL");
  });

  it("does not consume a challenge when the signature is invalid", async () => {
    const { input, publicJwk } = await createSignedInput();
    input.signatureBase64Url = "A".repeat(86);
    const { db, calls } = makeDb(publicJwk);

    await expect(authenticateDeviceRequest(db, input)).resolves.toBe(false);
    expect(calls).toHaveLength(1);
  });

  it("rejects stale timestamps before reading device state", async () => {
    const { input, publicJwk } = await createSignedInput();
    input.timestampUnixSeconds -= 301;
    const { db, calls } = makeDb(publicJwk);

    await expect(authenticateDeviceRequest(db, input)).resolves.toBe(false);
    expect(calls).toHaveLength(0);
  });

  it("rejects devices that are not approved", async () => {
    const { input, publicJwk } = await createSignedInput();
    const { db, calls } = makeDb(publicJwk, false);

    await expect(authenticateDeviceRequest(db, input)).resolves.toBe(false);
    expect(calls).toHaveLength(1);
  });

  it("rejects replay after the challenge has been consumed", async () => {
    const { input, publicJwk } = await createSignedInput();
    const { db } = makeDb(publicJwk);

    await expect(authenticateDeviceRequest(db, input)).resolves.toBe(true);
    await expect(authenticateDeviceRequest(db, input)).resolves.toBe(false);
  });
});
