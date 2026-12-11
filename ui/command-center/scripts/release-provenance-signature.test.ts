// @vitest-environment node
import { createHash, generateKeyPairSync, sign } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  createReleaseAttestationMessage,
  verifyReleaseProvenanceSignature,
} from "./release-provenance-signature.mjs";

const provenance = {
  schemaVersion: 2,
  attestationType: "mysticos-build-provenance-v2",
  sourceRevision: "a".repeat(40),
};
const provenanceBytes = new TextEncoder().encode(
  JSON.stringify(provenance, null, 2) + "\n",
);
const digest =
  "sha256:" + createHash("sha256").update(provenanceBytes).digest("hex");
const { publicKey, privateKey } = generateKeyPairSync("ed25519");
const { publicKey: otherPublicKey } = generateKeyPairSync("ed25519");
const publicKeyPem = publicKey.export({ type: "spki", format: "pem" });
const attestationMessage = createReleaseAttestationMessage(
  provenanceBytes,
  provenance.sourceRevision,
);
const attestation = {
  schemaVersion: 1,
  attestationType: "mysticos-build-provenance-release-attestation-v1",
  algorithm: "Ed25519",
  keyId: "release-key-2026",
  provenanceSha256: digest,
  signature: sign(null, attestationMessage, privateKey).toString("base64"),
};

function verify(overrides = {}) {
  return verifyReleaseProvenanceSignature({
    provenanceBytes,
    attestation,
    trustedPublicKeyPem: publicKeyPem,
    expectedKeyId: "release-key-2026",
    ...overrides,
  });
}

describe("Ed25519 external release provenance attestation", () => {
  it("verifies a detached signature against the externally trusted key", () => {
    const result = verify();
    expect(result.trustStatus).toBe("SIGNED_RELEASE_VERIFIED");
    expect(result.externallyAnchored).toBe(true);
    expect(result.keyId).toBe("release-key-2026");
    expect(result.provenanceSha256).toBe(digest);
  });

  it("rejects provenance modified after signing", () => {
    const changedBytes = new TextEncoder().encode(
      JSON.stringify(
        { ...provenance, sourceRevision: "b".repeat(40) },
        null,
        2,
      ) + "\n",
    );
    expect(() => verify({ provenanceBytes: changedBytes })).toThrow(
      /digest mismatch/i,
    );
  });

  it("rejects a modified signature even when the provenance digest is unchanged", () => {
    const invalidSignature = Buffer.alloc(64, 7).toString("base64");
    expect(() =>
      verify({
        attestation: { ...attestation, signature: invalidSignature },
      }),
    ).toThrow(/signature verification failed/i);
  });

  it("rejects a mismatched trusted key ID", () => {
    expect(() => verify({ expectedKeyId: "untrusted-key" })).toThrow(
      /key ID does not match/i,
    );
  });

  it("rejects a signature verified with another public key", () => {
    expect(() =>
      verify({
        trustedPublicKeyPem: otherPublicKey.export({
          type: "spki",
          format: "pem",
        }),
      }),
    ).toThrow(/signature verification failed/i);
  });

  it("rejects unsupported algorithms", () => {
    expect(() =>
      verify({
        attestation: { ...attestation, algorithm: "RSA-SHA256" },
      }),
    ).toThrow(/unsupported release attestation/i);
  });

  it("rejects unexpected attestation fields", () => {
    expect(() =>
      verify({
        attestation: { ...attestation, trusted: true },
      }),
    ).toThrow(/unexpected fields/i);
  });

  it("rejects malformed signatures", () => {
    expect(() =>
      verify({
        attestation: { ...attestation, signature: "not-base64" },
      }),
    ).toThrow(/signature encoding/i);
  });

  it("rejects non-Ed25519 trusted keys", () => {
    const { publicKey: rsaPublicKey } = generateKeyPairSync("rsa", {
      modulusLength: 2048,
    });
    expect(() =>
      verify({
        trustedPublicKeyPem: rsaPublicKey.export({
          type: "spki",
          format: "pem",
        }),
      }),
    ).toThrow(/must use Ed25519/i);
  });

  it("fails closed when strict mode has no trusted public key", () => {
    expect(() =>
      verify({
        trustedPublicKeyPem: undefined,
        expectedKeyId: undefined,
        requireTrusted: true,
      }),
    ).toThrow(/public key and key ID are required/i);
  });
});
