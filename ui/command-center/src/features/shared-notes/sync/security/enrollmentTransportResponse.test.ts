import { describe, expect, it } from "vitest";
import {
  canonicalizeEnrollmentReceipt,
  canonicalizeEnrollmentReceiptDigest,
  type EnrollmentReceiptV2
} from "./enrollmentReceipt";
import {
  canonicalizeHubTrustAnchor,
  verifyBundledHubTrustAnchor,
  type HubTrustAnchorV1
} from "./hubTrustAnchor";
import { deviceFingerprintSha256 } from "./enrollmentProof";
import {
  canonicalizeEnrollmentTransportReceipt,
  verifyEnrollmentTransportReceipt,
  type EnrollmentTransportReceiptV1
} from "./enrollmentTransportResponse";
import type { EnrollmentResponseVerificationContext } from "./enrollmentTransportClient";

const requestId = "11111111-1111-4111-8111-111111111111";
const deviceId = "22222222-2222-4222-8222-222222222222";
const workspaceId = "33333333-3333-4333-8333-333333333333";
const signingKeyId = "44444444-4444-4444-8444-444444444444";
const ecdhKeyId = "55555555-5555-4555-8555-555555555555";
const requestHash = "a".repeat(64);
const signingPublicJwk: JsonWebKey = {
  kty: "EC", crv: "P-256",
  x: "YP7UuiVanTHJYet0xjVtaMBJuJI7Yfps5mliLmDyn7Y",
  y: "eQP-EAi4vJmkGunpVii8ZPLxsgwtfp9Rd6PClNRGIpk",
  ext: true, key_ops: ["verify"]
};
const ecdhPublicJwk: JsonWebKey = {
  kty: "EC", crv: "P-256",
  x: "axfR8uEsQkf4vOblY6RA8ncDfYEt6zOg9KE5RdiYwpY",
  y: "T-NC4v4af5uO5-tKfA-eFivOM1drMV7Oy7ZAaDe_UfU",
  ext: true, key_ops: []
};
const now = new Date("2026-11-19T05:00:00.000Z");

function encode(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}
async function sign(pair: CryptoKeyPair, value: string): Promise<string> {
  const signature = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" }, pair.privateKey,
    new TextEncoder().encode(value)
  );
  return encode(new Uint8Array(signature));
}
async function fixture() {
  const pair = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]
  ) as CryptoKeyPair;
  const publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
  const manifest: HubTrustAnchorV1 = {
    schemaVersion: 1, keyId: "66666666-6666-4666-8666-666666666666",
    algorithm: "ECDSA-P256-SHA256", publicJwk,
    notBefore: new Date(now.getTime() - 60_000).toISOString(),
    notAfter: new Date(now.getTime() + 86_400_000).toISOString()
  };
  const pinBytes = await crypto.subtle.digest(
    "SHA-256", new TextEncoder().encode(canonicalizeHubTrustAnchor(manifest))
  );
  const pin = Array.from(new Uint8Array(pinBytes), byte => byte.toString(16).padStart(2, "0")).join("");
  const anchor = await verifyBundledHubTrustAnchor(manifest, pin, now);
  const fingerprintSha256 = await deviceFingerprintSha256(signingPublicJwk, ecdhPublicJwk);
  const context: EnrollmentResponseVerificationContext = {
    requestId, requestHash, requestKind: "pair", expectedStatus: "pending",
    signingKeyId, ecdhKeyId
  };
  return { pair, anchor, fingerprintSha256, context };
}
async function buildPending(f: Awaited<ReturnType<typeof fixture>>, changes: Partial<Pick<EnrollmentTransportReceiptV1, "fingerprintSha256" | "issuedAt">> = {}) {
  const unsigned: Omit<EnrollmentTransportReceiptV1, "signature"> = {
    schemaVersion: 1, requestId, requestHash, hubKeyId: f.anchor.keyId, status: "pending",
    deviceId, workspaceId, signingKeyId, ecdhKeyId,
    fingerprintSha256: f.fingerprintSha256, issuedAt: now.toISOString(),
    ...changes
  };
  const signature = await sign(f.pair, canonicalizeEnrollmentTransportReceipt({
    ...unsigned, approvalReceiptDigest: null
  }));
  return { ...unsigned, signature };
}

describe("signed enrollment transport response", () => {
  it("verifies Hub-signed pending response bound to request, keys and local fingerprint", async () => {
    const f = await fixture();
    const receipt = await buildPending(f);
    const result = await verifyEnrollmentTransportReceipt(
      receipt, f.anchor, f.context, { signingPublicJwk, ecdhPublicJwk }, now
    );
    expect(result.status).toBe("pending");
    expect(result.requestHash).toBe(requestHash);
    expect(result.deviceId).toBe(deviceId);
  });

  it("rejects response replay against another request or changed canonical hash", async () => {
    const f = await fixture();
    const receipt = await buildPending(f);
    await expect(verifyEnrollmentTransportReceipt(
      receipt, f.anchor, { ...f.context, requestHash: "b".repeat(64) },
      { signingPublicJwk, ecdhPublicJwk }, now
    )).rejects.toThrow(/exact request/);
  });

  it("rejects fingerprint substitution and invalid response signatures", async () => {
    const f = await fixture();
    const wrongFingerprint = await buildPending(f, { fingerprintSha256: "b".repeat(64) });
    await expect(verifyEnrollmentTransportReceipt(
      wrongFingerprint, f.anchor, f.context, { signingPublicJwk, ecdhPublicJwk }, now
    )).rejects.toThrow(/fingerprint/);
    const valid = await buildPending(f);
    const tampered = { ...valid, workspaceId: "77777777-7777-4777-8777-777777777777" };
    await expect(verifyEnrollmentTransportReceipt(
      tampered, f.anchor, f.context, { signingPublicJwk, ecdhPublicJwk }, now
    )).rejects.toThrow(/signature/);
  });

  it("requires a valid signed approval receipt inside bootstrap response", async () => {
    const f = await fixture();
    const receiptIssuedAt = now.toISOString();
    const approval: Omit<EnrollmentReceiptV2, "signature"> = {
      schemaVersion: 2,
      receiptId: "88888888-8888-4888-8888-888888888888",
      requestId, hubKeyId: f.anchor.keyId, deviceId, workspaceId,
      signingKeyId, ecdhKeyId, fingerprintSha256: f.fingerprintSha256,
      status: "approved", issuedAt: receiptIssuedAt,
      expiresAt: new Date(now.getTime() + 5 * 60_000).toISOString()
    };
    const approvalReceipt: EnrollmentReceiptV2 = {
      ...approval, signature: await sign(f.pair, canonicalizeEnrollmentReceipt(approval))
    };
    const approvalDigest = await (async () => {
      const bytes = new TextEncoder().encode(canonicalizeEnrollmentReceiptDigest(approval));
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
    })();
    const unsigned: Omit<EnrollmentTransportReceiptV1, "signature"> = {
      schemaVersion: 1, requestId, requestHash, hubKeyId: f.anchor.keyId,
      status: "approved", deviceId, workspaceId, signingKeyId, ecdhKeyId,
      fingerprintSha256: f.fingerprintSha256, issuedAt: now.toISOString(),
      approvalReceipt
    };
    const outerCanonical = canonicalizeEnrollmentTransportReceipt({
      ...unsigned, approvalReceiptDigest: approvalDigest
    });
    const response: EnrollmentTransportReceiptV1 = {
      ...unsigned, signature: await sign(f.pair, outerCanonical)
    };
    const result = await verifyEnrollmentTransportReceipt(
      response, f.anchor, { ...f.context, requestKind: "bootstrap", expectedStatus: "approved" },
      { signingPublicJwk, ecdhPublicJwk }, now
    );
    expect(result.status).toBe("approved");
    expect(result.approvalReceipt).toEqual(approvalReceipt);
  });

  it("rejects expired/future response timestamps and unsigned extra fields", async () => {
    const f = await fixture();
    const old = await buildPending(f, { issuedAt: new Date(now.getTime() - 10 * 60_000).toISOString() });
    await expect(verifyEnrollmentTransportReceipt(
      old, f.anchor, f.context, { signingPublicJwk, ecdhPublicJwk }, now
    )).rejects.toThrow(/timestamp/);
    const valid = await buildPending(f);
    await expect(verifyEnrollmentTransportReceipt(
      { ...valid, unexpected: true }, f.anchor, f.context, { signingPublicJwk, ecdhPublicJwk }, now
    )).rejects.toThrow(/schema/);
  });
});
