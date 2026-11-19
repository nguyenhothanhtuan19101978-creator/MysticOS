import { describe, expect, it } from "vitest";
import {
  BUNDLED_HUB_TRUST_ANCHOR,
  canonicalizeHubTrustAnchor,
  isVerifiedHubTrustAnchor,
  verifyBundledHubTrustAnchor,
  type HubTrustAnchorV1
} from "./hubTrustAnchor";

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

async function fixture() {
  const pair = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]
  ) as CryptoKeyPair;
  const publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
  const now = new Date("2026-11-19T04:00:00.000Z");
  const manifest: HubTrustAnchorV1 = {
    schemaVersion: 1,
    keyId: "123e4567-e89b-4d3a-a456-426614174000",
    algorithm: "ECDSA-P256-SHA256",
    publicJwk,
    notBefore: new Date(now.getTime() - 60_000).toISOString(),
    notAfter: new Date(now.getTime() + 86_400_000).toISOString()
  };
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(canonicalizeHubTrustAnchor(manifest))
  );
  const pin = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  return { manifest, pin, now, pair };
}

describe("Hub trust anchor pinning", () => {
  it("accepts only a manifest matching the independently supplied release pin", async () => {
    const { manifest, pin, now } = await fixture();
    const verified = await verifyBundledHubTrustAnchor(manifest, pin, now);
    expect(verified.fingerprintSha256).toBe(pin);
    expect(verified.keyId).toBe(manifest.keyId);
    expect(isVerifiedHubTrustAnchor(verified)).toBe(true);
    expect(isVerifiedHubTrustAnchor({ ...verified })).toBe(false);
    expect(verified.publicJwk.d).toBeUndefined();
    expect(verified.publicJwk.key_ops).toEqual(["verify"]);
  });

  it("rejects a key or manifest modified after the release pin was produced", async () => {
    const { manifest, pin, now, pair } = await fixture();
    const otherPair = await crypto.subtle.generateKey(
      { name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]
    ) as CryptoKeyPair;
    const otherJwk = await crypto.subtle.exportKey("jwk", otherPair.publicKey);
    await expect(verifyBundledHubTrustAnchor({ ...manifest, publicJwk: otherJwk }, pin, now))
      .rejects.toThrow(/independently pinned/);
    await expect(verifyBundledHubTrustAnchor(manifest, "0".repeat(64), now))
      .rejects.toThrow(/independently pinned/);
    expect(pair.privateKey).toBeDefined();
  });

  it("rejects private, unknown-member and non-P256 JWKs", async () => {
    const { manifest, pin, now } = await fixture();
    await expect(verifyBundledHubTrustAnchor({
      ...manifest, publicJwk: { ...manifest.publicJwk, d: "private" }
    }, pin, now)).rejects.toThrow(/public P-256/);
    await expect(verifyBundledHubTrustAnchor({
      ...manifest, publicJwk: { ...manifest.publicJwk, attacker: true }
    }, pin, now)).rejects.toThrow(/public P-256/);
    await expect(verifyBundledHubTrustAnchor({
      ...manifest, publicJwk: { ...manifest.publicJwk, crv: "P-384" }
    }, pin, now)).rejects.toThrow(/public P-256/);
  });

  it("rejects expired, not-yet-valid and noncanonical validity windows", async () => {
    const { manifest, now } = await fixture();
    const expired = {
      ...manifest,
      notBefore: new Date(now.getTime() - 86_400_000).toISOString(),
      notAfter: new Date(now.getTime() - 1).toISOString()
    };
    const future = {
      ...manifest,
      notBefore: new Date(now.getTime() + 1).toISOString()
    };
    const malformed = { ...manifest, notAfter: "2026-11-20T04:00:00Z" };
    const pin = "a".repeat(64);
    await expect(verifyBundledHubTrustAnchor(expired, pin, now)).rejects.toThrow(/not currently valid/);
    await expect(verifyBundledHubTrustAnchor(future, pin, now)).rejects.toThrow(/not currently valid/);
    await expect(verifyBundledHubTrustAnchor(malformed, pin, now)).rejects.toThrow(/manifest/);
  });

  it("fails closed while the pilot has no release-bundled Hub pin", () => {
    expect(BUNDLED_HUB_TRUST_ANCHOR).toBeNull();
  });
});
