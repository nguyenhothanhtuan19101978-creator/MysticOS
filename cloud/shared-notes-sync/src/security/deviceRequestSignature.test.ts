import { describe, expect, it } from "vitest";
import { canonicalizeDeviceRequest as clientCanonicalize } from "../../../../ui/command-center/src/features/shared-notes/sync/security/canonicalRequest";
import {
  canonicalizeDeviceRequest,
  verifyDeviceRequestSignature,
  type DeviceRequestCanonicalInput,
} from "./deviceRequestSignature";

const request: DeviceRequestCanonicalInput = {
  method: "post",
  pathAndQuery: "/v1/sync/push?limit=20",
  timestampUnixSeconds: 1_795_000_000,
  challengeId: "123e4567-e89b-42d3-a456-426614174000",
  nonceBase64Url: "c3ludGhldGljLW5vbmNl",
  bodySha256Hex: "a".repeat(64),
};

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function makeSignature(
  privateKey: CryptoKey,
  value: string,
): Promise<string> {
  const signature = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    privateKey,
    new TextEncoder().encode(value),
  );
  return toBase64Url(new Uint8Array(signature));
}

describe("Worker device request signature verification", () => {
  it("produces the same canonical bytes as the browser client", () => {
    expect(canonicalizeDeviceRequest(request)).toBe(clientCanonicalize(request));
  });

  it("verifies a valid Web Crypto ECDSA P-256/P1363 signature", async () => {
    const pair = await crypto.subtle.generateKey(
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["sign", "verify"],
    );
    const publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
    const signatureBase64Url = await makeSignature(pair.privateKey, canonicalizeDeviceRequest(request));

    await expect(verifyDeviceRequestSignature({
      request,
      publicJwk,
      signatureBase64Url,
    })).resolves.toBe(true);
  });

  it("rejects a signature when a signed request field changes", async () => {
    const pair = await crypto.subtle.generateKey(
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["sign", "verify"],
    );
    const publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
    const signatureBase64Url = await makeSignature(pair.privateKey, canonicalizeDeviceRequest(request));

    await expect(verifyDeviceRequestSignature({
      request: { ...request, pathAndQuery: "/v1/sync/pull" },
      publicJwk,
      signatureBase64Url,
    })).resolves.toBe(false);
  });

  it("rejects a modified signature", async () => {
    const pair = await crypto.subtle.generateKey(
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["sign", "verify"],
    );
    const publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
    const signatureBase64Url = await makeSignature(pair.privateKey, canonicalizeDeviceRequest(request));
    const replacement = signatureBase64Url.startsWith("A") ? "B" : "A";

    await expect(verifyDeviceRequestSignature({
      request,
      publicJwk,
      signatureBase64Url: replacement + signatureBase64Url.slice(1),
    })).resolves.toBe(false);
  });

  it("rejects non-canonical base64url pad bits", async () => {
    const pair = await crypto.subtle.generateKey(
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["sign", "verify"],
    );
    const publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
    const signatureBase64Url = await makeSignature(pair.privateKey, canonicalizeDeviceRequest(request));
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
    const lastIndex = alphabet.indexOf(signatureBase64Url.charAt(signatureBase64Url.length - 1));
    expect(lastIndex % 16).toBe(0);
    const nonCanonical = signatureBase64Url.slice(0, -1) + alphabet.charAt(lastIndex + 1);

    await expect(verifyDeviceRequestSignature({
      request,
      publicJwk,
      signatureBase64Url: nonCanonical,
    })).rejects.toThrow(/canonical base64url/);
  });

  it("rejects non-P1363 signature lengths", async () => {
    await expect(verifyDeviceRequestSignature({
      request,
      publicJwk: { kty: "EC", crv: "P-256", x: "A".repeat(43), y: "B".repeat(43) },
      signatureBase64Url: "too-short",
    })).rejects.toThrow(/64-byte/);
  });

  it("rejects private or non-P-256 public JWK material", async () => {
    await expect(verifyDeviceRequestSignature({
      request,
      publicJwk: {
        kty: "EC",
        crv: "P-384",
        x: "A".repeat(43),
        y: "B".repeat(43),
      },
      signatureBase64Url: "A".repeat(86),
    })).rejects.toThrow(/public-only ECDSA P-256/);
  });
});
