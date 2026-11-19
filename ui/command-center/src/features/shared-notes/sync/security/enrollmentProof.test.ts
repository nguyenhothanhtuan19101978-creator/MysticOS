import { describe, expect, it } from "vitest";
import {
  buildBootstrapEnrollmentRequest,
  buildPairEnrollmentRequest,
  canonicalizeBootstrapProof,
  canonicalizePairProof
} from "./enrollmentProof";

const requestId = "11111111-1111-4111-8111-111111111111";
const sessionId = "22222222-2222-4222-8222-222222222222";
const signingKeyId = "33333333-3333-4333-8333-333333333333";
const ecdhKeyId = "44444444-4444-4444-8444-444444444444";
const signingX = "YP7UuiVanTHJYet0xjVtaMBJuJI7Yfps5mliLmDyn7Y";
const signingY = "eQP-EAi4vJmkGunpVii8ZPLxsgwtfp9Rd6PClNRGIpk";
const point2X = "fPJ7GI0DT36KUjgDBLUaw8CJaeJ38hs1pgtI_EdmmXg";
const point2Y = "B3dVENuO0EApPZrGn3Qw27p9reY86YIpngS3nSJ4c9E";
const code = "AQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQE";
const nonce = "AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgI";
const signingPublicJwk: JsonWebKey = { kty: "EC", crv: "P-256", x: signingX, y: signingY, ext: true, key_ops: ["verify"] };
const ecdhPublicJwk: JsonWebKey = { kty: "EC", crv: "P-256", x: "axfR8uEsQkf4vOblY6RA8ncDfYEt6zOg9KE5RdiYwpY", y: "T-NC4v4af5uO5-tKfA-eFivOM1drMV7Oy7ZAaDe_UfU", ext: true, key_ops: [] };
const keys = { signingKeyId, signingPublicJwk, ecdhKeyId, ecdhPublicJwk };

function signer(byte: number) {
  return async () => new Uint8Array(64).fill(byte);
}

describe("enrollment proof builders", () => {
  it("canonicalizes bootstrap proof with LF separators and capability hash only", async () => {
    const canonical = await canonicalizeBootstrapProof({
      ...keys, requestId, deviceLabel: "  Máy 1  ", bootstrapCode: code
    });
    expect(canonical.startsWith("MYSTICOS-SHARED-NOTES-BOOTSTRAP-V1\n")).toBe(true);
    expect(canonical.endsWith(await (async () => {
      const bytes = Uint8Array.from(atob(code.replaceAll("-", "+").replaceAll("_", "/") + "="), c => c.charCodeAt(0));
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
    })())).toBe(true);
    expect(canonical).not.toContain(code);
    expect(canonical).not.toContain("\\n");
  });

  it("canonicalizes pair proof with session, nonce and capability hash", async () => {
    const canonical = await canonicalizePairProof({
      ...keys, pairingSessionId: sessionId, pairingNonce: nonce,
      pairingRequestId: requestId, deviceLabel: "Machine 2", pairingCode: code
    });
    expect(canonical.split("\n")).toHaveLength(14);
    expect(canonical.startsWith("MYSTICOS-SHARED-NOTES-PAIR-V1\n")).toBe(true);
    expect(canonical).not.toContain(code);
  });

  it("keeps bootstrap idempotency digest stable when ECDSA signature changes", async () => {
    const input = { ...keys, requestId, deviceLabel: "Machine 1", bootstrapCode: code };
    const first = await buildBootstrapEnrollmentRequest({ ...input, sign: signer(1) });
    const retry = await buildBootstrapEnrollmentRequest({ ...input, sign: signer(2) });
    expect(first.requestHash).toBe(retry.requestHash);
    expect(first.body).not.toEqual(retry.body);
    expect(first.path).toBe("/v1/workspaces/bootstrap");
  });

  it("keeps pair idempotency digest stable when ECDSA signature changes", async () => {
    const input = {
      ...keys, pairingSessionId: sessionId, pairingNonce: nonce,
      pairingRequestId: requestId, deviceLabel: "Machine 2", pairingCode: code
    };
    const first = await buildPairEnrollmentRequest({ ...input, sign: signer(1) });
    const retry = await buildPairEnrollmentRequest({ ...input, sign: signer(2) });
    expect(first.requestHash).toBe(retry.requestHash);
    expect(first.body).not.toEqual(retry.body);
    expect(first.path).toBe("/v1/devices/pair");
  });

  it("rejects malformed capability, key JWK members and unsafe labels", async () => {
    await expect(canonicalizeBootstrapProof({
      ...keys, requestId, deviceLabel: "Machine 1", bootstrapCode: "short"
    })).rejects.toThrow();
    await expect(canonicalizeBootstrapProof({
      ...keys, signingPublicJwk: { ...signingPublicJwk, d: "private" },
      requestId, deviceLabel: "Machine 1", bootstrapCode: code
    })).rejects.toThrow();
    await expect(canonicalizePairProof({
      ...keys, pairingSessionId: sessionId, pairingNonce: nonce,
      pairingRequestId: requestId, deviceLabel: "bad\nlabel", pairingCode: code
    })).rejects.toThrow();
  });


  it("rejects syntactically valid coordinates that are not P-256 curve points", async () => {
    await expect(canonicalizeBootstrapProof({
      ...keys,
      signingPublicJwk: { ...signingPublicJwk, x: code, y: nonce },
      requestId,
      deviceLabel: "Machine 1",
      bootstrapCode: code
    })).rejects.toThrow(/valid P-256 curve point/);
  });

  it("rejects uppercase UUID aliases before canonical proof construction", async () => {
    const alphaRequestId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    const alphaSessionId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
    await expect(canonicalizeBootstrapProof({
      ...keys, requestId: alphaRequestId.toUpperCase(), deviceLabel: "Machine 1", bootstrapCode: code
    })).rejects.toThrow(/UUIDv4/);
    await expect(canonicalizePairProof({
      ...keys, pairingSessionId: alphaSessionId.toUpperCase(), pairingNonce: nonce,
      pairingRequestId: requestId, deviceLabel: "Machine 2", pairingCode: code
    })).rejects.toThrow(/malformed/);
  });

  it("rejects Unicode bidirectional controls in device labels", async () => {
    for (const bidi of ["\u202e", "\u2066", "\u200f", "\u061c"]) {
      await expect(canonicalizeBootstrapProof({
        ...keys, requestId, deviceLabel: `Machine ${bidi}1`, bootstrapCode: code
      })).rejects.toThrow(/safe Unicode/);
    }
  });

  it("rejects duplicate key IDs or identical signing and ECDH public keys", async () => {
    await expect(canonicalizeBootstrapProof({
      ...keys, ecdhKeyId: signingKeyId, requestId, deviceLabel: "Machine 1", bootstrapCode: code
    })).rejects.toThrow();
    await expect(canonicalizeBootstrapProof({
      ...keys, ecdhPublicJwk: signingPublicJwk,
      requestId, deviceLabel: "Machine 1", bootstrapCode: code
    })).rejects.toThrow();
  });

  it("changes the bootstrap idempotency digest when any signed field changes", async () => {
    const input = { ...keys, requestId, deviceLabel: "Machine 1", bootstrapCode: code };
    const base = await buildBootstrapEnrollmentRequest({ ...input, sign: signer(1) });
    const variants = [
      { ...input, requestId: "77777777-7777-4777-8777-777777777777" },
      { ...input, deviceLabel: "Machine 2" },
      { ...input, bootstrapCode: "AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgI" },
      { ...input, signingKeyId: "55555555-5555-4555-8555-555555555555" },
      { ...input, signingPublicJwk: { ...signingPublicJwk, x: point2X, y: point2Y } },
      { ...input, ecdhKeyId: "66666666-6666-4666-8666-666666666666" },
      { ...input, ecdhPublicJwk: { ...ecdhPublicJwk, x: point2X, y: point2Y } }
    ];
    for (const variant of variants) {
      const changed = await buildBootstrapEnrollmentRequest({ ...variant, sign: signer(1) });
      expect(changed.requestId === base.requestId && changed.requestHash === base.requestHash).toBe(false);
      expect(changed.requestHash).not.toBe(base.requestHash);
    }
  });

  it("changes the pairing idempotency digest when any signed field changes", async () => {
    const input = {
      ...keys, pairingSessionId: sessionId, pairingNonce: nonce,
      pairingRequestId: requestId, deviceLabel: "Machine 2", pairingCode: code
    };
    const base = await buildPairEnrollmentRequest({ ...input, sign: signer(1) });
    const variants = [
      { ...input, pairingSessionId: "77777777-7777-4777-8777-777777777777" },
      { ...input, pairingNonce: "AQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQE" },
      { ...input, pairingRequestId: "88888888-8888-4888-8888-888888888888" },
      { ...input, deviceLabel: "Machine 3" },
      { ...input, pairingCode: "AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgI" },
      { ...input, signingKeyId: "55555555-5555-4555-8555-555555555555" },
      { ...input, signingPublicJwk: { ...signingPublicJwk, x: point2X, y: point2Y } },
      { ...input, ecdhKeyId: "66666666-6666-4666-8666-666666666666" },
      { ...input, ecdhPublicJwk: { ...ecdhPublicJwk, x: point2X, y: point2Y } }
    ];
    for (const variant of variants) {
      const changed = await buildPairEnrollmentRequest({ ...variant, sign: signer(1) });
      expect(changed.requestHash).not.toBe(base.requestHash);
    }
  });
  it("encodes a fixed 64-byte P1363 signature as canonical unpadded base64url", async () => {
    const signatureHex = "EFD48B2AACB6A8FD1140DD9CD45E81D69D2C877B56AAF991C34D0EA84EAF3716F7CB1C942D657C41D436C7A1B6E29F65F3E900DBB9AFF4064DC4AB2F843ACDA8";
    const signatureBytes = Uint8Array.from(
      signatureHex.match(/.{2}/g) ?? [],
      byte => Number.parseInt(byte, 16)
    );
    const request = await buildBootstrapEnrollmentRequest({
      ...keys,
      requestId,
      deviceLabel: "Machine 1",
      bootstrapCode: code,
      sign: async () => signatureBytes
    });
    const body = JSON.parse(new TextDecoder().decode(request.body)) as { proofSignature: string };
    expect(body.proofSignature).toBe(
      "79SLKqy2qP0RQN2c1F6B1p0sh3tWqvmRw00OqE6vNxb3yxyULWV8QdQ2x6G24p9l8-kA27mv9AZNxKsvhDrNqA"
    );
  });

});
