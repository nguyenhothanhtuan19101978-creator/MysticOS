import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract.js";
import {
  signRealityProofAttestation,
  verifyRealityProofAttestation,
} from "./RealityProofAttestation.js";

<<<<<<< HEAD
const { privateKey, publicKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
=======
const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048,
>>>>>>> origin/main
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
  publicKeyEncoding: { type: "spki", format: "pem" },
});

const now = Date.parse("2026-10-12T10:00:00.000Z");
const artifact: BrowserRealityProofArtifact = {
  kind: "BROWSER_REALITY_PROOF_ARTIFACT",
  version: "1.0",
  proofId: "attestation-test",
  valid: true,
  source: "REAL_BROWSER_SCREENSHOT",
  url: "https://mysticos.example.test/",
  title: "MysticOS test target",
  capturedAt: "2026-10-12T09:59:30.000Z",
  content: {
    visibleText: "test",
    headings: ["test"],
    counts: { headings: 1, interactive: 0, totalElements: 1 },
  },
  viewport: { width: 1280, height: 720 },
  realityState: "OBSERVED",
  confidence: "HIGH",
  signals: ["REAL_SCREENSHOT_PRESENT"],
  proof: {
    screenshotPresent: true,
    pngSignatureValid: true,
    viewportValid: true,
    browserRealityReachable: true,
    evidenceAccepted: true,
  },
};

function signed() {
  return signRealityProofAttestation(artifact, {
    nonce: "one-time-nonce",
    targetUrl: artifact.url,
    capturedAt: artifact.capturedAt,
    verifierVersion: "test-verifier/1",
    privateKey,
  });
}

const options = {
  publicKey,
  expectedNonce: "one-time-nonce",
  expectedTargetUrl: artifact.url,
  maxAgeMs: 60_000,
  nowMs: now,
};

describe("RealityProofAttestation", () => {
  it("signs and verifies a target-bound, fresh artifact", () => {
<<<<<<< HEAD
    expect(verifyRealityProofAttestation(artifact, signed(), options)).toBe(
      true,
    );
=======
    expect(verifyRealityProofAttestation(artifact, signed(), options)).toBe(true);
>>>>>>> origin/main
  });

  it("rejects a nonce mismatch", () => {
    expect(() =>
      verifyRealityProofAttestation(artifact, signed(), {
        ...options,
        expectedNonce: "different-nonce",
      }),
    ).toThrow("Reality Proof attestation nonce mismatch");
  });

  it("rejects a target mismatch", () => {
    expect(() =>
      verifyRealityProofAttestation(artifact, signed(), {
        ...options,
        expectedTargetUrl: "https://other.example.test/",
      }),
    ).toThrow("Reality Proof attestation target mismatch");
  });

  it("rejects an artifact changed after signing", () => {
    const changed = { ...artifact, title: "changed after signing" };
    expect(() =>
      verifyRealityProofAttestation(changed, signed(), options),
    ).toThrow("Reality Proof artifact digest mismatch");
  });

  it("rejects a stale attestation", () => {
    expect(() =>
      verifyRealityProofAttestation(artifact, signed(), {
        ...options,
        nowMs: now + 120_000,
      }),
    ).toThrow("Reality Proof attestation is stale or from the future");
  });

<<<<<<< HEAD
  it("refuses to sign an artifact whose target differs from the requested target", () => {
    expect(() =>
      signRealityProofAttestation(artifact, {
        nonce: "one-time-nonce",
        targetUrl: "https://other.example.test/",
        capturedAt: artifact.capturedAt,
        verifierVersion: "test-verifier/1",
        privateKey,
      }),
    ).toThrow(
      "Reality Proof artifact target does not match attestation target",
    );
  });

  it("refuses to sign an artifact with failed proof flags", () => {
    const failedArtifact = {
      ...artifact,
      proof: { ...artifact.proof, pngSignatureValid: false },
    };
    expect(() =>
      signRealityProofAttestation(failedArtifact, {
        nonce: "one-time-nonce",
        targetUrl: artifact.url,
        capturedAt: artifact.capturedAt,
        verifierVersion: "test-verifier/1",
        privateKey,
      }),
    ).toThrow("Reality Proof artifact has failed proof checks");
  });

=======
>>>>>>> origin/main
  it("rejects an invalid signature", () => {
    const result = signed();
    expect(() =>
      verifyRealityProofAttestation(
        artifact,
        { ...result, signature: "invalid-signature" },
        options,
      ),
    ).toThrow("Reality Proof attestation signature is invalid");
  });
});
