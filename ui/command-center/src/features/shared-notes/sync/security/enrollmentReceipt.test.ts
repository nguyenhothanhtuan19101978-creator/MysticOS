import { describe, expect, it } from "vitest";
import { canonicalizeHubTrustAnchor, verifyBundledHubTrustAnchor, type HubTrustAnchorV1 } from "./hubTrustAnchor";
import {
  canonicalizeEnrollmentReceipt,
  canonicalizeEnrollmentReceiptDigest,
  verifyEnrollmentReceipt,
  isVerifiedEnrollmentReceipt,
  type EnrollmentReceiptV2,
  type PendingEnrollmentBinding
} from "./enrollmentReceipt";

const uuid = (n: number) => `123e4567-e89b-4${n.toString(16).padStart(3,"0")}-a456-426614174000`;
const pending: PendingEnrollmentBinding = {
  enrollmentState: "pending",
  hubDeviceId: uuid(1),
  workspaceId: uuid(2),
  signingKeyId: uuid(3),
  ecdhKeyId: uuid(4),
  expectedFingerprintSha256: "a".repeat(64)
};
const now = new Date("2026-11-19T04:00:00.000Z");

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+","-").replaceAll("/","_").replaceAll("=","");
}

async function fixture() {
  const pair = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" }, true, ["sign","verify"]
  ) as CryptoKeyPair;
  const jwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
  const manifest: HubTrustAnchorV1 = {
    schemaVersion: 1,
    keyId: uuid(7),
    algorithm: "ECDSA-P256-SHA256",
    publicJwk: jwk,
    notBefore: "2026-11-19T03:00:00.000Z",
    notAfter: "2026-11-20T04:00:00.000Z"
  };
  const anchorDigest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonicalizeHubTrustAnchor(manifest)));
  const anchorPin = Array.from(new Uint8Array(anchorDigest), byte => byte.toString(16).padStart(2, "0")).join("");
  const trustAnchor = await verifyBundledHubTrustAnchor(manifest, anchorPin, now);
  const unsigned: Omit<EnrollmentReceiptV2,"signature"> = {
    schemaVersion: 2,
    receiptId: uuid(5),
    requestId: uuid(6),
    hubKeyId: trustAnchor.keyId,
    deviceId: pending.hubDeviceId,
    workspaceId: pending.workspaceId,
    signingKeyId: pending.signingKeyId,
    ecdhKeyId: pending.ecdhKeyId,
    fingerprintSha256: "a".repeat(64),
    status: "approved",
    issuedAt: "2026-11-19T03:59:00.000Z",
    expiresAt: "2026-11-19T04:10:00.000Z"
  };
  const signature = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    pair.privateKey,
    new TextEncoder().encode(canonicalizeEnrollmentReceipt(unsigned))
  );
  return { jwk, pair, trustAnchor, receipt: { ...unsigned, signature: base64Url(new Uint8Array(signature)) } };
}

describe("Hub enrollment receipt verification", () => {
  it("accepts a valid Hub signature bound to the pending device and both key IDs", async () => {
    const { trustAnchor, receipt, pair } = await fixture();
    const verified = await verifyEnrollmentReceipt(receipt, trustAnchor, pending, now);
    expect(verified.schemaVersion).toBe(2);
    expect(verified.hubKeyId).toBe(trustAnchor.keyId);
    expect(verified.deviceId).toBe(pending.hubDeviceId);
    expect(verified.signingKeyId).toBe(pending.signingKeyId);
    expect(verified.ecdhKeyId).toBe(pending.ecdhKeyId);
    const unsignedReceipt = Object.fromEntries(
      Object.entries(receipt).filter(([key]) => key !== "signature")
    ) as Omit<EnrollmentReceiptV2, "signature">;
    const expectedDigest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(canonicalizeEnrollmentReceiptDigest(unsignedReceipt))
    );
    const expectedHex = Array.from(new Uint8Array(expectedDigest), byte => byte.toString(16).padStart(2, "0")).join("");
    expect(verified.receiptDigest).toBe(expectedHex);

    // A separately generated valid ECDSA signature may differ on retry. The
    // verified claims digest must remain stable so the durable ledger can replay.
    const retryUnsignedReceipt = {
      ...unsignedReceipt,
      issuedAt: "2026-11-19T03:59:30.000Z",
      expiresAt: "2026-11-19T04:10:30.000Z"
    };
    const retrySignature = await crypto.subtle.sign(
      { name: "ECDSA", hash: "SHA-256" },
      pair.privateKey,
      new TextEncoder().encode(canonicalizeEnrollmentReceipt(retryUnsignedReceipt))
    );
    const retryReceipt = { ...retryUnsignedReceipt, signature: base64Url(new Uint8Array(retrySignature)) };
    const replay = await verifyEnrollmentReceipt(retryReceipt, trustAnchor, pending, now);
    expect(replay.receiptDigest).toBe(verified.receiptDigest);
    expect(isVerifiedEnrollmentReceipt(verified)).toBe(true);
    expect(isVerifiedEnrollmentReceipt({ ...verified })).toBe(false);
  });

  it("rejects legacy receipt v1 because it has no signed Hub key identity", async () => {
    const { trustAnchor, receipt } = await fixture();
    await expect(verifyEnrollmentReceipt({ ...receipt, schemaVersion: 1 }, trustAnchor, pending, now))
      .rejects.toThrow("malformed");
  });

  it("rejects a changed field or invalid signature", async () => {
    const { trustAnchor, receipt } = await fixture();
    await expect(verifyEnrollmentReceipt({ ...receipt, workspaceId: uuid(9) }, trustAnchor, pending, now)).rejects.toThrow();
  });

  it("rejects a receipt signed by an untrusted/different key", async () => {
    const { receipt } = await fixture();
    const other = await crypto.subtle.generateKey(
      { name: "ECDSA", namedCurve: "P-256" }, true, ["sign","verify"]
    ) as CryptoKeyPair;
    const otherJwk = await crypto.subtle.exportKey("jwk", other.publicKey);
    const otherManifest: HubTrustAnchorV1 = { schemaVersion: 1, keyId: uuid(8), algorithm: "ECDSA-P256-SHA256", publicJwk: otherJwk, notBefore: "2026-11-19T03:00:00.000Z", notAfter: "2026-11-20T04:00:00.000Z" };
    const otherDigest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonicalizeHubTrustAnchor(otherManifest)));
    const otherPin = Array.from(new Uint8Array(otherDigest), byte => byte.toString(16).padStart(2, "0")).join("");
    const otherAnchor = await verifyBundledHubTrustAnchor(otherManifest, otherPin, now);
    await expect(verifyEnrollmentReceipt(receipt, otherAnchor, pending, now)).rejects.toThrow("Hub key ID");
  });

  it("rejects a receipt for another device or changed key binding", async () => {
    const { trustAnchor, receipt } = await fixture();
    await expect(verifyEnrollmentReceipt({ ...receipt, hubKeyId: uuid(9) }, trustAnchor, pending, now)).rejects.toThrow("Hub key ID");
    await expect(verifyEnrollmentReceipt({ ...receipt, deviceId: uuid(8) }, trustAnchor, pending, now)).rejects.toThrow("does not match");
    await expect(verifyEnrollmentReceipt({ ...receipt, ecdhKeyId: uuid(7) }, trustAnchor, pending, now)).rejects.toThrow("does not match");
    await expect(verifyEnrollmentReceipt({ ...receipt, fingerprintSha256: "b".repeat(64) }, trustAnchor, pending, now)).rejects.toThrow("does not match");
  });

  it("rejects expired, future-dated and overlong receipts", async () => {
    const { trustAnchor, receipt } = await fixture();
    await expect(verifyEnrollmentReceipt({ ...receipt, expiresAt: "2026-11-19T03:59:59.000Z" }, trustAnchor, pending, now)).rejects.toThrow("validity window");
    await expect(verifyEnrollmentReceipt({ ...receipt, issuedAt: "2026-11-19T05:00:00.000Z" }, trustAnchor, pending, now)).rejects.toThrow("validity window");
    await expect(verifyEnrollmentReceipt({ ...receipt, expiresAt: "2026-11-19T04:30:00.000Z" }, trustAnchor, pending, now)).rejects.toThrow("validity window");
    await expect(verifyEnrollmentReceipt({ ...receipt, issuedAt: "2026-11-19T03:59:00Z" }, trustAnchor, pending, now)).rejects.toThrow("validity window");
  });

  it("rejects unknown fields, malformed JWKs and non-pending identities", async () => {
    const { trustAnchor, receipt } = await fixture();
    await expect(verifyEnrollmentReceipt({ ...receipt, extra: true }, trustAnchor, pending, now)).rejects.toThrow("malformed");
    await expect(verifyEnrollmentReceipt(receipt, { ...trustAnchor, publicJwk: { ...trustAnchor.publicJwk, d: "private" } } as never, pending, now)).rejects.toThrow("independently pinned");
    await expect(verifyEnrollmentReceipt(receipt, trustAnchor, { ...pending, enrollmentState: "unpaired" } as unknown as PendingEnrollmentBinding, now)).rejects.toThrow("pending");
  });
});
