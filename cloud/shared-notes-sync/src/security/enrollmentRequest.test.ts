import { describe, expect, it } from "vitest";
import {
  EnrollmentRequestInputError,
  MAX_ENROLLMENT_REQUEST_BODY_BYTES,
  parseAndVerifyEnrollmentRequest,
} from "./enrollmentRequest";

const requestId = "11111111-1111-4111-8111-111111111111";
const signingKeyId = "33333333-3333-4333-8333-333333333333";
const ecdhKeyId = "44444444-4444-4444-8444-444444444444";
const code = "AQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQE";
const nonce = "AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgI";

async function makeKeys() {
  const signingPair = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"],
  ) as CryptoKeyPair;
  const ecdhPair = await crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"],
  ) as CryptoKeyPair;
  return {
    signingPair,
    signingPublicJwk: await crypto.subtle.exportKey("jwk", signingPair.publicKey),
    ecdhPublicJwk: await crypto.subtle.exportKey("jwk", ecdhPair.publicKey),
  };
}

async function makeRequest(kind: "bootstrap" | "pair", overrides: Record<string, unknown> = {}) {
  const keys = await makeKeys();
  const body = kind === "bootstrap"
    ? {
        schemaVersion: 1, bootstrapCode: code, requestId, deviceLabel: "Machine 1",
        signingKeyId, signingPublicJwk: keys.signingPublicJwk,
        ecdhKeyId, ecdhPublicJwk: keys.ecdhPublicJwk,
      }
    : {
        schemaVersion: 1, pairingSessionId: "22222222-2222-4222-8222-222222222222",
        pairingCode: code, pairingNonce: nonce, pairingRequestId: requestId,
        deviceLabel: "Machine 2", signingKeyId, signingPublicJwk: keys.signingPublicJwk,
        ecdhKeyId, ecdhPublicJwk: keys.ecdhPublicJwk,
      };
  const canonicalFields = kind === "bootstrap"
    ? { ...body }
    : { ...body };
  const canonical = kind === "bootstrap"
    ? await (await import("./enrollmentProof")).canonicalizeBootstrapEnrollmentProof(canonicalFields as never)
    : await (await import("./enrollmentProof")).canonicalizePairEnrollmentProof(canonicalFields as never);
  const signatureBytes = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" }, keys.signingPair.privateKey, new TextEncoder().encode(canonical),
  );
  let binary = "";
  for (const byte of new Uint8Array(signatureBytes)) binary += String.fromCharCode(byte);
  const signature = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  return new Request("https://hub.invalid/v1/enrollment", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...body, ...overrides, proofSignature: signature }),
  });
}

describe("parseAndVerifyEnrollmentRequest", () => {
  it("reconstructs bootstrap canonical proof and computes the server request hash", async () => {
    const request = await makeRequest("bootstrap");
    const result = await parseAndVerifyEnrollmentRequest(request, "bootstrap");
    expect(result.kind).toBe("bootstrap");
    expect(result.requestId).toBe(requestId);
    expect(result.requestHash).toMatch(/^[a-f0-9]{64}$/);
    expect(result.fingerprintSha256).toMatch(/^[a-f0-9]{64}$/);
  });

  it("reconstructs pair canonical proof and computes the server request hash", async () => {
    const request = await makeRequest("pair");
    const result = await parseAndVerifyEnrollmentRequest(request, "pair");
    expect(result.kind).toBe("pair");
    expect(result.requestId).toBe(requestId);
    expect(result.requestHash).toMatch(/^[a-f0-9]{64}$/);
  });

  it("rejects unknown top-level fields", async () => {
    const request = await makeRequest("bootstrap", { requestHash: "a".repeat(64) });
    await expect(parseAndVerifyEnrollmentRequest(request, "bootstrap"))
      .rejects.toThrow(/exact schema/);
  });

  it("rejects unknown JWK members", async () => {
    const request = await makeRequest("bootstrap", {
      signingPublicJwk: { kty: "EC", crv: "P-256", x: "a", y: "b", d: "private" },
    });
    await expect(parseAndVerifyEnrollmentRequest(request, "bootstrap")).rejects.toThrow(/strict public P-256 JWK/);
  });

  it("rejects duplicate keys before schema validation", async () => {
    const request = await makeRequest("bootstrap");
    const body = await request.text();
    const duplicated = body.replace('"schemaVersion":1', '"schemaVersion":1,"schemaVersion":1');
    const malformed = new Request(request.url, {
      method: "POST", headers: { "content-type": "application/json" }, body: duplicated,
    });
    await expect(parseAndVerifyEnrollmentRequest(malformed, "bootstrap")).rejects.toThrow(/strict JSON/);
  });

  it("rejects an invalid proof signature", async () => {
    const request = await makeRequest("bootstrap", { deviceLabel: "Changed after signing" });
    await expect(parseAndVerifyEnrollmentRequest(request, "bootstrap")).rejects.toThrow(/signature is invalid/);
  });

  it("rejects invalid UTF-8 and non-JSON media types", async () => {
    const invalidUtf8 = new Request("https://hub.invalid/v1/enrollment", {
      method: "POST", headers: { "content-type": "application/json" },
      body: new Uint8Array([0xc3, 0x28]),
    });
    await expect(parseAndVerifyEnrollmentRequest(invalidUtf8, "bootstrap")).rejects.toThrow(/valid UTF-8/);
    const wrongType = new Request("https://hub.invalid/v1/enrollment", {
      method: "POST", headers: { "content-type": "text/plain" }, body: "{}",
    });
    await expect(parseAndVerifyEnrollmentRequest(wrongType, "bootstrap")).rejects.toMatchObject({
      code: "UNSUPPORTED_MEDIA_TYPE", status: 415,
    });
  });

  it("rejects oversized bodies before JSON parsing", async () => {
    const oversized = new Request("https://hub.invalid/v1/enrollment", {
      method: "POST", headers: { "content-type": "application/json" },
      body: " ".repeat(MAX_ENROLLMENT_REQUEST_BODY_BYTES + 1),
    });
    await expect(parseAndVerifyEnrollmentRequest(oversized, "bootstrap")).rejects.toMatchObject({
      code: "REQUEST_TOO_LARGE", status: 413,
    });
  });

  it("rejects non-POST requests", async () => {
    const request = new Request("https://hub.invalid/v1/enrollment", { method: "GET" });
    await expect(parseAndVerifyEnrollmentRequest(request, "bootstrap")).rejects.toThrow(/POST/);
  });
});
