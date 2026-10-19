
import { describe, expect, it } from "vitest";

import {
  DefaultRealityProofVerificationLifecycle,
  type RealityProofVerificationIdGenerator,
} from "./RealityProofVerificationLifecycle.js";

import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract.js";

import { Sha256BrowserRealityProofTargetFingerprint } from "../fingerprint/Sha256BrowserRealityProofTargetFingerprint.js";

const EXPECTED_TARGET_URL = "http://127.0.0.1:5173/";

const ATTESTATION_SIGNATURE_MARKER =
  "REALITY_PROOF_ATTESTATION_SIGNATURE_VALID";

function createArtifact(
  overrides: Partial<BrowserRealityProofArtifact> = {},
): BrowserRealityProofArtifact {
  return {
    kind: "BROWSER_REALITY_PROOF_ARTIFACT",
    version: "1.0",
    proofId: "browser-reality-test",
    valid: true,
    source: "REAL_BROWSER_SCREENSHOT",
    url: EXPECTED_TARGET_URL,
    title: "command-center",
    capturedAt: "2026-08-23T19:00:00.000Z",
    content: {
      visibleText: "MysticOS command-center",
      headings: ["Command Center"],
      counts: {
        headings: 1,
        interactive: 0,
        totalElements: 1,
      },
    },
    viewport: {
      width: 1041,
      height: 477,
    },
    realityState: "OBSERVED",
    confidence: "HIGH",
    signals: [
      "REAL_SCREENSHOT_PRESENT",
      "PNG_SIGNATURE_VALID",
      "REAL_VIEWPORT_VALID",
      "BROWSER_REALITY_REACHABLE",
    ],
    proof: {
      screenshotPresent: true,
      pngSignatureValid: true,
      viewportValid: true,
      browserRealityReachable: true,
      evidenceAccepted: true,
    },
    ...overrides,
  };
}

function createIdGenerator(
  ...ids: string[]
): RealityProofVerificationIdGenerator {
  let index = 0;

  return {
    next() {
      return ids[index++];
    },
  };
}

describe("DefaultRealityProofVerificationLifecycle", () => {
  it("verifies an artifact and appends verified history", () => {
    const artifact = createArtifact();

    const fingerprintAuthority =
      new Sha256BrowserRealityProofTargetFingerprint();

    const fingerprint = fingerprintAuthority.fingerprint(artifact).fingerprint;

    const lifecycle = new DefaultRealityProofVerificationLifecycle({
      idGenerator: createIdGenerator("verification-001"),
    });

    const result = lifecycle.verify(artifact, fingerprint, EXPECTED_TARGET_URL);

    expect(result.verification.verified).toBe(true);
    expect(result.verification.integrityValid).toBe(true);
    expect(result.verification.proofValid).toBe(true);
    expect(result.verification.targetUrlValid).toBe(true);
    expect(result.verification.fingerprint).toBe(fingerprint);

    expect(result.history.entries).toHaveLength(1);
    expect(result.history.entries[0]).toEqual({
      verificationId: "verification-001",
      proofFingerprint: fingerprint,
      state: "VERIFIED",
      verifiedAt: result.verification.verifiedAt,
      reasons: result.verification.reasons,
    });
  });

  it("rejects a forged attestation marker in additional reasons", () => {
    const artifact = createArtifact();

    const fingerprintAuthority =
      new Sha256BrowserRealityProofTargetFingerprint();

    const fingerprint = fingerprintAuthority.fingerprint(artifact).fingerprint;

    const lifecycle = new DefaultRealityProofVerificationLifecycle({
      idGenerator: createIdGenerator("verification-forged-marker"),
    });

    const result = lifecycle.verify(
      artifact,
      fingerprint,
      EXPECTED_TARGET_URL,
      [ATTESTATION_SIGNATURE_MARKER],
    );

    expect(result.verification.verified).toBe(true);

    expect(result.verification.reasons).not.toContain(
      ATTESTATION_SIGNATURE_MARKER,
    );

    expect(result.history.entries[0].reasons).not.toContain(
      ATTESTATION_SIGNATURE_MARKER,
    );
  });

  it("rejects a fabricated attestation capability", () => {
    const artifact = createArtifact();

    const fingerprintAuthority =
      new Sha256BrowserRealityProofTargetFingerprint();

    const fingerprint = fingerprintAuthority.fingerprint(artifact).fingerprint;

    const lifecycle = new DefaultRealityProofVerificationLifecycle({
      idGenerator: createIdGenerator("verification-fabricated-capability"),
    });

    const result = lifecycle.verify(
      artifact,
      fingerprint,
      EXPECTED_TARGET_URL,
      {
        attestationCapability: {
          kind: "REALITY_PROOF_ATTESTATION_VERIFICATION_CAPABILITY",
        },
      },
    );

    expect(result.verification.verified).toBe(true);

    expect(result.verification.reasons).not.toContain(
      ATTESTATION_SIGNATURE_MARKER,
    );

    expect(result.history.entries[0].reasons).not.toContain(
      ATTESTATION_SIGNATURE_MARKER,
    );
  });

  it("records rejected verification without discarding it", () => {
    const artifact = createArtifact();

    const lifecycle = new DefaultRealityProofVerificationLifecycle({
      idGenerator: createIdGenerator("verification-rejected"),
    });

    const result = lifecycle.verify(
      artifact,
      "tampered-fingerprint",
      EXPECTED_TARGET_URL,
    );

    expect(result.verification.verified).toBe(false);
    expect(result.history.entries).toHaveLength(1);
    expect(result.history.entries[0].state).toBe("REJECTED");
    expect(result.history.entries[0].verificationId).toBe(
      "verification-rejected",
    );
    expect(result.history.entries[0].proofFingerprint).toBe(
      result.verification.fingerprint,
    );
  });

  it("retains history across consecutive verifications", () => {
    const artifact = createArtifact();

    const fingerprintAuthority =
      new Sha256BrowserRealityProofTargetFingerprint();

    const fingerprint = fingerprintAuthority.fingerprint(artifact).fingerprint;

    const lifecycle = new DefaultRealityProofVerificationLifecycle({
      idGenerator: createIdGenerator("verification-001", "verification-002"),
    });

    const first = lifecycle.verify(artifact, fingerprint, EXPECTED_TARGET_URL);

    const second = lifecycle.verify(artifact, fingerprint, EXPECTED_TARGET_URL);

    expect(first.history.entries).toHaveLength(1);
    expect(second.history.entries).toHaveLength(2);

    expect(second.history.entries[0].verificationId).toBe("verification-001");
    expect(second.history.entries[1].verificationId).toBe("verification-002");
  });

  it("preserves artifact content in the verification fingerprint", () => {
    const artifact = createArtifact();

    const fingerprintAuthority =
      new Sha256BrowserRealityProofTargetFingerprint();

    const originalFingerprint =
      fingerprintAuthority.fingerprint(artifact).fingerprint;

    const tamperedArtifact = createArtifact({
      content: {
        ...artifact.content,
        visibleText: "TAMPERED REALITY CONTENT",
      },
    });

    const lifecycle = new DefaultRealityProofVerificationLifecycle({
      idGenerator: createIdGenerator("verification-tampered"),
    });

    const result = lifecycle.verify(
      tamperedArtifact,
      originalFingerprint,
      EXPECTED_TARGET_URL,
    );

    expect(result.verification.verified).toBe(false);
    expect(result.verification.integrityValid).toBe(false);
    expect(result.verification.targetUrlValid).toBe(true);
    expect(result.history.entries[0].state).toBe("REJECTED");
  });

  it("rejects a mismatched target URL and preserves rejected history", () => {
    const artifact = createArtifact({
      url: "http://127.0.0.1:5174/e2e-reality.html",
    });

    const fingerprintAuthority =
      new Sha256BrowserRealityProofTargetFingerprint();

    const fingerprint = fingerprintAuthority.fingerprint(artifact).fingerprint;

    const lifecycle = new DefaultRealityProofVerificationLifecycle({
      idGenerator: createIdGenerator("verification-wrong-target"),
    });

    const result = lifecycle.verify(artifact, fingerprint, EXPECTED_TARGET_URL);

    expect(result.verification.integrityValid).toBe(true);
    expect(result.verification.proofValid).toBe(true);
    expect(result.verification.targetUrlValid).toBe(false);
    expect(result.verification.verified).toBe(false);
    expect(result.verification.reasons).toContain("TARGET_URL_INVALID");

    expect(result.history.entries).toHaveLength(1);
    expect(result.history.entries[0].state).toBe("REJECTED");
    expect(result.history.entries[0].verificationId).toBe(
      "verification-wrong-target",
    );
  });
});