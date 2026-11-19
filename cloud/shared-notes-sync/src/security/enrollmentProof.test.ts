import { describe, expect, it } from "vitest";
import {
  buildBootstrapEnrollmentRequest as buildClientBootstrapEnrollmentRequest,
  canonicalizeBootstrapProof as clientBootstrap,
  canonicalizePairProof as clientPair,
  deviceFingerprintSha256 as clientFingerprint,
} from "../../../../ui/command-center/src/features/shared-notes/sync/security/enrollmentProof";
import {
  canonicalizeBootstrapEnrollmentProof,
  canonicalizePairEnrollmentProof,
  enrollmentDeviceFingerprintSha256,
  enrollmentCapabilitySha256,
  enrollmentRequestHash,
  verifyEnrollmentProofSignature,
  type EnrollmentPublicKeys,
} from "./enrollmentProof";

const requestId = "11111111-1111-4111-8111-111111111111";
const sessionId = "22222222-2222-4222-8222-222222222222";
const signingKeyId = "33333333-3333-4333-8333-333333333333";
const ecdhKeyId = "44444444-4444-4444-8444-444444444444";
const code = "AQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQE";
const nonce = "AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgI";
const signingPublicJwk: JsonWebKey = {
  kty: "EC", crv: "P-256",
  x: "axfR8uEsQkf4vOblY6RA8ncDfYEt6zOg9KE5RdiYwpY",
  y: "T-NC4v4af5uO5-tKfA-eFivOM1drMV7Oy7ZAaDe_UfU",
  ext: true, key_ops: ["verify"],
};
const ecdhPublicJwk: JsonWebKey = {
  kty: "EC", crv: "P-256",
  x: "fPJ7GI0DT36KUjgDBLUaw8CJaeJ38hs1pgtI_EdmmXg",
  y: "B3dVENuO0EApPZrGn3Qw27p9reY86YIpngS3nSJ4c9E",
  ext: true, key_ops: [],
};
const keys: EnrollmentPublicKeys = { signingKeyId, signingPublicJwk, ecdhKeyId, ecdhPublicJwk };

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function makeSigningKeys(): Promise<CryptoKeyPair> {
  return crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["sign", "verify"],
  ) as Promise<CryptoKeyPair>;
}

async function makeEcdhKeys(): Promise<CryptoKeyPair> {
  return crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveBits"],
  ) as Promise<CryptoKeyPair>;
}

async function sign(privateKey: CryptoKey, canonical: string): Promise<string> {
  const bytes = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    privateKey,
    new TextEncoder().encode(canonical),
  );
  return toBase64Url(new Uint8Array(bytes));
}

describe("Worker enrollment proof primitives", () => {
  it("matches the fixed bootstrap canonicalization and SHA-256 test vector", async () => {
    const canonical = await canonicalizeBootstrapEnrollmentProof({
      ...keys, requestId, deviceLabel: "  Ma\u0301y 1  ", bootstrapCode: code,
    });
    expect(canonical).toBe([
      "MYSTICOS-SHARED-NOTES-BOOTSTRAP-V1",
      requestId,
      "Máy 1",
      signingKeyId,
      "EC-P256-ECDSA",
      signingPublicJwk.x,
      signingPublicJwk.y,
      ecdhKeyId,
      "EC-P256-ECDH",
      ecdhPublicJwk.x,
      ecdhPublicJwk.y,
      "72cd6e8422c407fb6d098690f1130b7ded7ec2f7f5e1d30bd9d521f015363793",
    ].join("\n"));
    await expect(enrollmentRequestHash(canonical)).resolves.toBe(
      "d8482a891fe365e5b28be7494788f7451c6fd949954f61c34f800c958deb2020",
    );
  });

  it("hashes capability and pairing nonce bytes for D1 storage, not their base64url text", async () => {
    await expect(enrollmentCapabilitySha256(code, "Bootstrap capability"))
      .resolves.toBe("72cd6e8422c407fb6d098690f1130b7ded7ec2f7f5e1d30bd9d521f015363793");
    await expect(enrollmentCapabilitySha256(nonce, "Pairing nonce"))
      .resolves.toBe("75877bb41d393b5fb8455ce60ecd8dda001d06316496b14dfa7f895656eeca4a");
    await expect(enrollmentCapabilitySha256("not-a-capability"))
      .rejects.toThrow(/canonical 32-byte base64url/);
  });

  it("matches the fixed pair canonicalization and SHA-256 test vector", async () => {
    const canonical = await canonicalizePairEnrollmentProof({
      ...keys, pairingSessionId: sessionId, pairingNonce: nonce,
      pairingRequestId: requestId, deviceLabel: "Máy 2", pairingCode: code,
    });
    expect(canonical).toBe([
      "MYSTICOS-SHARED-NOTES-PAIR-V1",
      sessionId,
      nonce,
      requestId,
      "Máy 2",
      signingKeyId,
      "EC-P256-ECDSA",
      signingPublicJwk.x,
      signingPublicJwk.y,
      ecdhKeyId,
      "EC-P256-ECDH",
      ecdhPublicJwk.x,
      ecdhPublicJwk.y,
      "72cd6e8422c407fb6d098690f1130b7ded7ec2f7f5e1d30bd9d521f015363793",
    ].join("\n"));
    await expect(enrollmentRequestHash(canonical)).resolves.toBe(
      "c5f4ac54c4f631c1f5c9a508833986fb1edaec5cb0a61cd745797ea34fb551a9",
    );
  });

  it("matches browser-client canonicalization for bootstrap and pairing", async () => {
    const bootstrapInput = { ...keys, requestId, deviceLabel: " Máy 1 ", bootstrapCode: code };
    const pairInput = {
      ...keys, pairingSessionId: sessionId, pairingNonce: nonce,
      pairingRequestId: requestId, deviceLabel: "Máy 2", pairingCode: code,
    };
    await expect(canonicalizeBootstrapEnrollmentProof(bootstrapInput))
      .resolves.toBe(await clientBootstrap(bootstrapInput));
    await expect(canonicalizePairEnrollmentProof(pairInput))
      .resolves.toBe(await clientPair(pairInput));
  });

  it("matches the client fingerprint v1 vector and excludes key IDs", async () => {
    const fingerprint = await enrollmentDeviceFingerprintSha256(signingPublicJwk, ecdhPublicJwk);
    expect(fingerprint).toBe("09eec687b1afb9b25a32ac11f8f55fbc3b24608662b1c36d9b098356249461e1");
    await expect(clientFingerprint(signingPublicJwk, ecdhPublicJwk)).resolves.toBe(fingerprint);
  });

  it("verifies the published RFC 6979 P-256/SHA-256 P1363 known-answer vector", async () => {
    const publicJwk: JsonWebKey = {
      kty: "EC",
      crv: "P-256",
      x: "YP7UuiVanTHJYet0xjVtaMBJuJI7Yfps5mliLmDyn7Y",
      y: "eQP-EAi4vJmkGunpVii8ZPLxsgwtfp9Rd6PClNRGIpk",
      ext: true,
      key_ops: ["verify"],
    };
    const signature = "79SLKqy2qP0RQN2c1F6B1p0sh3tWqvmRw00OqE6vNxb3yxyULWV8QdQ2x6G24p9l8-kA27mv9AZNxKsvhDrNqA";
    await expect(verifyEnrollmentProofSignature("sample", publicJwk, signature)).resolves.toBe(true);
    await expect(verifyEnrollmentProofSignature("sample!", publicJwk, signature)).resolves.toBe(false);
  });

  it("verifies a signature emitted by the browser-client request builder", async () => {
    const signingPair = await makeSigningKeys();
    const ecdhPair = await makeEcdhKeys();
    const signingJwk = await crypto.subtle.exportKey("jwk", signingPair.publicKey);
    const ecdhJwk = await crypto.subtle.exportKey("jwk", ecdhPair.publicKey);
    const request = await buildClientBootstrapEnrollmentRequest({
      signingKeyId,
      signingPublicJwk: signingJwk,
      ecdhKeyId,
      ecdhPublicJwk: ecdhJwk,
      requestId,
      deviceLabel: "Machine 1",
      bootstrapCode: code,
      sign: async canonical => new Uint8Array(await crypto.subtle.sign(
        { name: "ECDSA", hash: "SHA-256" },
        signingPair.privateKey,
        new TextEncoder().encode(canonical),
      )),
    });
    const body = JSON.parse(new TextDecoder().decode(request.body)) as { proofSignature: string };
    const canonical = await canonicalizeBootstrapEnrollmentProof({
      signingKeyId, signingPublicJwk: signingJwk, ecdhKeyId, ecdhPublicJwk: ecdhJwk,
      requestId, deviceLabel: "Machine 1", bootstrapCode: code,
    });
    expect(request.requestHash).toBe(await enrollmentRequestHash(canonical));
    expect(body.proofSignature).toMatch(/^[A-Za-z0-9_-]{86}$/);
    await expect(verifyEnrollmentProofSignature(canonical, signingJwk, body.proofSignature)).resolves.toBe(true);
  });

  it("verifies a valid browser Web Crypto ECDSA P-256 P1363 proof", async () => {
    const signingPair = await makeSigningKeys();
    const ecdhPair = await makeEcdhKeys();
    const signingJwk = await crypto.subtle.exportKey("jwk", signingPair.publicKey);
    const ecdhJwk = await crypto.subtle.exportKey("jwk", ecdhPair.publicKey);
    const canonical = await canonicalizeBootstrapEnrollmentProof({
      signingKeyId, signingPublicJwk: signingJwk, ecdhKeyId, ecdhPublicJwk: ecdhJwk,
      requestId, deviceLabel: "Machine 1", bootstrapCode: code,
    });
    const signature = await sign(signingPair.privateKey, canonical);
    await expect(verifyEnrollmentProofSignature(canonical, signingJwk, signature)).resolves.toBe(true);
    await expect(verifyEnrollmentProofSignature(canonical + "\ntampered", signingJwk, signature)).resolves.toBe(false);
  });

  it("verifies a valid pair-proof P-256 signature and rejects tampering", async () => {
    const signingPair = await makeSigningKeys();
    const ecdhPair = await makeEcdhKeys();
    const signingJwk = await crypto.subtle.exportKey("jwk", signingPair.publicKey);
    const ecdhJwk = await crypto.subtle.exportKey("jwk", ecdhPair.publicKey);
    const canonical = await canonicalizePairEnrollmentProof({
      signingKeyId, signingPublicJwk: signingJwk, ecdhKeyId, ecdhPublicJwk: ecdhJwk,
      pairingSessionId: sessionId, pairingNonce: nonce, pairingRequestId: requestId,
      deviceLabel: "Machine 2", pairingCode: code,
    });
    const signature = await sign(signingPair.privateKey, canonical);
    expect(signature).toMatch(/^[A-Za-z0-9_-]{86}$/);
    await expect(verifyEnrollmentProofSignature(canonical, signingJwk, signature)).resolves.toBe(true);
    await expect(verifyEnrollmentProofSignature(canonical + "\ntampered", signingJwk, signature)).resolves.toBe(false);
  });

  it("rejects uppercase UUID aliases before canonical proof construction", async () => {
    const alphaRequestId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    const alphaSessionId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
    await expect(canonicalizeBootstrapEnrollmentProof({
      ...keys, requestId: alphaRequestId.toUpperCase(), deviceLabel: "Machine 1", bootstrapCode: code,
    })).rejects.toThrow(/UUIDv4/);
    await expect(canonicalizePairEnrollmentProof({
      ...keys, pairingSessionId: alphaSessionId.toUpperCase(), pairingNonce: nonce,
      pairingRequestId: requestId, deviceLabel: "Machine 2", pairingCode: code,
    })).rejects.toThrow(/UUIDv4/);
  });

  it("rejects Unicode bidirectional controls in device labels", async () => {
    for (const bidi of ["\u202e", "\u2066", "\u200f", "\u061c"]) {
      await expect(canonicalizeBootstrapEnrollmentProof({
        ...keys, requestId, deviceLabel: `Machine ${bidi}1`, bootstrapCode: code,
      })).rejects.toThrow(/safe Unicode/);
    }
  });

  it("rejects malformed capability, nonce, key metadata and unsafe labels", async () => {
    await expect(canonicalizeBootstrapEnrollmentProof({
      ...keys, requestId, deviceLabel: "Machine 1", bootstrapCode: "short",
    })).rejects.toThrow(/32-byte/);
    await expect(canonicalizePairEnrollmentProof({
      ...keys, pairingSessionId: sessionId, pairingNonce: "bad",
      pairingRequestId: requestId, deviceLabel: "Machine 2", pairingCode: code,
    })).rejects.toThrow(/32-byte/);
    await expect(canonicalizeBootstrapEnrollmentProof({
      ...keys, signingPublicJwk: { ...signingPublicJwk, d: "private" },
      requestId, deviceLabel: "Machine 1", bootstrapCode: code,
    })).rejects.toThrow(/strict P-256/);
    await expect(canonicalizePairEnrollmentProof({
      ...keys, pairingSessionId: sessionId, pairingNonce: nonce,
      pairingRequestId: requestId, deviceLabel: "bad\nlabel", pairingCode: code,
    })).rejects.toThrow(/safe Unicode/);
  });

  it("rejects P-256 coordinates that are not points on the curve", async () => {
    await expect(canonicalizeBootstrapEnrollmentProof({
      ...keys,
      ecdhPublicJwk: {
        kty: "EC", crv: "P-256",
        x: "A".repeat(43), y: "A".repeat(43), key_ops: [],
      },
      requestId, deviceLabel: "Machine 1", bootstrapCode: code,
    })).rejects.toThrow();
  });

  it("rejects reused key IDs, identical key material and malformed P1363 signatures", async () => {
    await expect(canonicalizeBootstrapEnrollmentProof({
      ...keys, ecdhKeyId: signingKeyId, requestId, deviceLabel: "Machine 1", bootstrapCode: code,
    })).rejects.toThrow(/invalid or reused/);
    await expect(canonicalizeBootstrapEnrollmentProof({
      ...keys, ecdhPublicJwk: { ...signingPublicJwk, key_ops: [] },
      requestId, deviceLabel: "Machine 1", bootstrapCode: code,
    })).rejects.toThrow(/independent/);
    await expect(verifyEnrollmentProofSignature("message", signingPublicJwk, "short"))
      .rejects.toThrow(/64-byte P1363/);
  });

  it("changes bootstrap and pair request hashes when signed fields change", async () => {
    const alternateSigningPair = await makeSigningKeys();
    const alternateEcdhPair = await makeEcdhKeys();
    const alternateSigningJwk = await crypto.subtle.exportKey("jwk", alternateSigningPair.publicKey);
    const alternateEcdhJwk = await crypto.subtle.exportKey("jwk", alternateEcdhPair.publicKey);
    const alternateCode = "AwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwM";
    const alternateNonce = "BAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQ";

    const bootstrap = {
      ...keys, requestId, deviceLabel: "Machine 1", bootstrapCode: code,
    };
    const bootstrapBase = await enrollmentRequestHash(
      await canonicalizeBootstrapEnrollmentProof(bootstrap),
    );
    const bootstrapVariants = [
      { ...bootstrap, requestId: "77777777-7777-4777-8777-777777777777" },
      { ...bootstrap, deviceLabel: "Machine 2" },
      { ...bootstrap, bootstrapCode: alternateCode },
      { ...bootstrap, signingKeyId: "55555555-5555-4555-8555-555555555555" },
      { ...bootstrap, signingPublicJwk: alternateSigningJwk },
      { ...bootstrap, ecdhKeyId: "66666666-6666-4666-8666-666666666666" },
      { ...bootstrap, ecdhPublicJwk: alternateEcdhJwk },
    ];
    for (const variant of bootstrapVariants) {
      const digest = await enrollmentRequestHash(
        await canonicalizeBootstrapEnrollmentProof(variant),
      );
      expect(digest).not.toBe(bootstrapBase);
    }

    const pair = {
      ...keys, pairingSessionId: sessionId, pairingNonce: nonce,
      pairingRequestId: requestId, deviceLabel: "Machine 2", pairingCode: code,
    };
    const pairBase = await enrollmentRequestHash(
      await canonicalizePairEnrollmentProof(pair),
    );
    const pairVariants = [
      { ...pair, pairingSessionId: "77777777-7777-4777-8777-777777777777" },
      { ...pair, pairingNonce: alternateNonce },
      { ...pair, pairingRequestId: "88888888-8888-4888-8888-888888888888" },
      { ...pair, deviceLabel: "Machine 3" },
      { ...pair, pairingCode: alternateCode },
      { ...pair, signingKeyId: "55555555-5555-4555-8555-555555555555" },
      { ...pair, signingPublicJwk: alternateSigningJwk },
      { ...pair, ecdhKeyId: "66666666-6666-4666-8666-666666666666" },
      { ...pair, ecdhPublicJwk: alternateEcdhJwk },
    ];
    for (const variant of pairVariants) {
      const digest = await enrollmentRequestHash(
        await canonicalizePairEnrollmentProof(variant),
      );
      expect(digest).not.toBe(pairBase);
    }
  });
});
