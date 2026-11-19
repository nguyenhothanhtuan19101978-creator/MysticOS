import { describe, expect, it } from "vitest";
import {
  canonicalizeHubTrustAnchor,
  verifyBundledHubTrustAnchor,
  type HubTrustAnchorV1
} from "./hubTrustAnchor";
import {
  canonicalizeHubTrustAnchorRotation,
  isHubTrustAnchorRotationActive,
  isVerifiedHubTrustAnchorRotation,
  verifyHubTrustAnchorRotation,
  type HubTrustAnchorRotationV1
} from "./hubTrustAnchorRotation";

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

async function fingerprint(anchor: HubTrustAnchorV1): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(canonicalizeHubTrustAnchor(anchor))
  );
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

async function fixture() {
  const now = new Date("2026-11-19T04:00:00.000Z");
  const oldPair = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]
  ) as CryptoKeyPair;
  const nextPair = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]
  ) as CryptoKeyPair;
  const oldManifest: HubTrustAnchorV1 = {
    schemaVersion: 1,
    keyId: "123e4567-e89b-4d3a-a456-426614174000",
    algorithm: "ECDSA-P256-SHA256",
    publicJwk: await crypto.subtle.exportKey("jwk", oldPair.publicKey),
    notBefore: "2026-11-18T00:00:00.000Z",
    notAfter: "2026-12-01T00:00:00.000Z"
  };
  const nextManifest: HubTrustAnchorV1 = {
    schemaVersion: 1,
    keyId: "223e4567-e89b-4d3a-a456-426614174000",
    algorithm: "ECDSA-P256-SHA256",
    publicJwk: await crypto.subtle.exportKey("jwk", nextPair.publicKey),
    notBefore: "2026-11-19T04:00:00.000Z",
    notAfter: "2027-01-01T00:00:00.000Z"
  };
  const oldFingerprint = await fingerprint(oldManifest);
  const nextFingerprint = await fingerprint(nextManifest);
  const current = await verifyBundledHubTrustAnchor(oldManifest, oldFingerprint, now);
  const unsigned: Omit<HubTrustAnchorRotationV1, "signature"> = {
    schemaVersion: 1,
    sequence: 2,
    previousKeyId: oldManifest.keyId,
    previousFingerprintSha256: oldFingerprint,
    nextManifest,
    nextFingerprintSha256: nextFingerprint,
    issuedAt: "2026-11-19T04:00:00.000Z",
    activateAt: "2026-11-19T05:00:00.000Z",
    retirePreviousAt: "2026-11-20T05:00:00.000Z"
  };
  const signature = new Uint8Array(await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    oldPair.privateKey,
    new TextEncoder().encode(canonicalizeHubTrustAnchorRotation(unsigned))
  ));
  const rotation: HubTrustAnchorRotationV1 = { ...unsigned, signature: base64Url(signature) };
  return { now, oldPair, current, nextManifest, nextPair, rotation, oldFingerprint };
}

describe("Hub trust-anchor rotation", () => {
  it("verifies a one-step successor signed by the current trusted key", async () => {
    const { now, current, rotation } = await fixture();
    const verified = await verifyHubTrustAnchorRotation(rotation, current, 1, now);
    expect(verified.sequence).toBe(2);
    expect(verified.nextAnchor.keyId).toBe(rotation.nextManifest.keyId);
    expect(isVerifiedHubTrustAnchorRotation(verified)).toBe(true);
    expect(isVerifiedHubTrustAnchorRotation({ ...verified })).toBe(false);
    expect(isHubTrustAnchorRotationActive(verified, now)).toBe(false);
    expect(isHubTrustAnchorRotationActive(verified, new Date(rotation.activateAt))).toBe(true);
  });

  it("rejects rollback, skipped sequence and a different predecessor", async () => {
    const { now, current, rotation } = await fixture();
    await expect(verifyHubTrustAnchorRotation({ ...rotation, sequence: 1 }, current, 1, now))
      .rejects.toThrow(/sequence/);
    await expect(verifyHubTrustAnchorRotation({ ...rotation, sequence: 3 }, current, 1, now))
      .rejects.toThrow(/sequence/);
    await expect(verifyHubTrustAnchorRotation({
      ...rotation, previousKeyId: "323e4567-e89b-4d3a-a456-426614174000"
    }, current, 1, now)).rejects.toThrow(/currently trusted/);
  });

  it("rejects invalid signatures and modified successor manifests", async () => {
    const { now, current, rotation, nextPair } = await fixture();
    await expect(verifyHubTrustAnchorRotation({
      ...rotation, signature: base64Url(new Uint8Array(64))
    }, current, 1, now)).rejects.toThrow(/signature/);
    const unrelatedPair = await crypto.subtle.generateKey(
      { name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]
    ) as CryptoKeyPair;
    const unrelatedJwk = await crypto.subtle.exportKey("jwk", unrelatedPair.publicKey);
    await expect(verifyHubTrustAnchorRotation({
      ...rotation, nextManifest: { ...rotation.nextManifest, publicJwk: unrelatedJwk }
    }, current, 1, now)).rejects.toThrow();

    const sameKeyManifest: HubTrustAnchorV1 = {
      ...rotation.nextManifest,
      keyId: "323e4567-e89b-4d3a-a456-426614174000",
      publicJwk: current.publicJwk as JsonWebKey
    };
    const sameKeyFingerprint = await fingerprint(sameKeyManifest);
    const sameKeyUnsigned = {
      schemaVersion: rotation.schemaVersion,
      sequence: rotation.sequence,
      previousKeyId: rotation.previousKeyId,
      previousFingerprintSha256: rotation.previousFingerprintSha256,
      nextManifest: sameKeyManifest,
      nextFingerprintSha256: sameKeyFingerprint,
      issuedAt: rotation.issuedAt,
      activateAt: rotation.activateAt,
      retirePreviousAt: rotation.retirePreviousAt
    };
    const sameKeySignature = new Uint8Array(await crypto.subtle.sign(
      { name: "ECDSA", hash: "SHA-256" },
      oldPair.privateKey,
      new TextEncoder().encode(canonicalizeHubTrustAnchorRotation(sameKeyUnsigned))
    ));
    await expect(verifyHubTrustAnchorRotation({
      ...sameKeyUnsigned,
      signature: base64Url(sameKeySignature)
    }, current, 1, now)).rejects.toThrow(/new public key material/);
  });

  it("rejects invalid overlap, expired predecessor and excessive lead time", async () => {
    const { now, current, rotation } = await fixture();
    await expect(verifyHubTrustAnchorRotation({
      ...rotation, retirePreviousAt: "2026-12-01T00:00:00.000Z"
    }, current, 1, now)).rejects.toThrow(/overlap/);
    await expect(verifyHubTrustAnchorRotation(rotation, current, 1, new Date("2026-12-01T00:00:00.000Z")))
      .rejects.toThrow(/validity/);
    await expect(verifyHubTrustAnchorRotation({
      ...rotation, activateAt: "2027-01-01T00:00:00.000Z"
    }, current, 1, now)).rejects.toThrow(/validity/);
  });

  it("requires a real verifier-produced current anchor", async () => {
    const { now, current, rotation } = await fixture();
    await expect(verifyHubTrustAnchorRotation({ ...rotation }, { ...current }, 1, now))
      .rejects.toThrow(/currently trusted anchor/);
  });
});
