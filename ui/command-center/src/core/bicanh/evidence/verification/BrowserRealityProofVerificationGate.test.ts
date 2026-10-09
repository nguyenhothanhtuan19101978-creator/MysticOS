
import { describe, expect, it } from "vitest";

import type {
  BrowserRealityProofArtifact,
} from "../artifact/BrowserRealityProofArtifactContract";

import {
  Sha256BrowserRealityProofFingerprint,
} from "../fingerprint/Sha256BrowserRealityProofFingerprint";

import {
  Sha256BrowserRealityProofIntegrityVerifier,
} from "../integrity/Sha256BrowserRealityProofIntegrityVerifier";

import {
  DefaultBrowserRealityProofVerificationGate,
} from "./BrowserRealityProofVerificationGate";

const EXPECTED_TARGET_URL = "http://127.0.0.1:5173/";

function validArtifact(): BrowserRealityProofArtifact {
  return {
    version: "1.0",
    proofId: "proof-test-001",
    kind: "BROWSER_REALITY_PROOF_ARTIFACT",
    valid: true,
    source: "REAL_BROWSER_SCREENSHOT",
    url: EXPECTED_TARGET_URL,
    title: "command-center",
    capturedAt: new Date().toISOString(),
    viewport: {
      width: 1280,
      height: 720,
    },
    realityState: "OBSERVED",
    confidence: "HIGH",
    signals: [
      "DOM_AVAILABLE",
      "RUNTIME_AVAILABLE",
    ],
    proof: {
      screenshotPresent: true,
      browserRealityReachable: true,
      viewportValid: true,
      pngSignatureValid: true,
      evidenceAccepted: true,
    },
    content: {
      visibleText: "command-center",
      headings: [],
      counts: {
        headings: 0,
        interactive: 0,
        totalElements: 1,
      },
    },
  };
}

function invalidArtifact(): BrowserRealityProofArtifact {
  return {
    ...validArtifact(),
    valid: false,
    proofId: "proof-invalid-001",
    title: "invalid-proof",
  };
}

function fingerprint(
  artifact: BrowserRealityProofArtifact,
): string {
  return new Sha256BrowserRealityProofFingerprint()
    .fingerprint(artifact)
    .fingerprint;
}

describe(
  "DefaultBrowserRealityProofVerificationGate",
  () => {
    it("verifies a valid and untampered proof artifact", () => {
      const artifact = validArtifact();
      const gate =
        new DefaultBrowserRealityProofVerificationGate();

      const result = gate.verify({
        artifact,
        expectedFingerprint: fingerprint(artifact),
        expectedTargetUrl: EXPECTED_TARGET_URL,
      });

      expect(result.verified).toBe(true);
      expect(result.integrityValid).toBe(true);
      expect(result.proofValid).toBe(true);
      expect(result.targetUrlValid).toBe(true);
      expect(result.reasons).toContain("TARGET_URL_VALID");
      expect(result.reasons).toContain(
        "REALITY_PROOF_VERIFIED",
      );
    });

    it("rejects a tampered proof artifact", () => {
      const artifact = validArtifact();
      const expectedFingerprint = fingerprint(artifact);

      const tamperedArtifact: BrowserRealityProofArtifact = {
        ...artifact,
        title: "tampered",
      };

      const gate =
        new DefaultBrowserRealityProofVerificationGate();

      const result = gate.verify({
        artifact: tamperedArtifact,
        expectedFingerprint,
        expectedTargetUrl: EXPECTED_TARGET_URL,
      });

      expect(result.verified).toBe(false);
      expect(result.integrityValid).toBe(false);
      expect(result.proofValid).toBe(true);
      expect(result.targetUrlValid).toBe(true);
      expect(result.reasons).toContain("INTEGRITY_INVALID");
      expect(result.reasons).toContain(
        "REALITY_PROOF_REJECTED",
      );
    });

    it("rejects an invalid proof artifact", () => {
      const artifact = invalidArtifact();
      const gate =
        new DefaultBrowserRealityProofVerificationGate();

      const result = gate.verify({
        artifact,
        expectedFingerprint: fingerprint(artifact),
        expectedTargetUrl: EXPECTED_TARGET_URL,
      });

      expect(result.verified).toBe(false);
      expect(result.integrityValid).toBe(true);
      expect(result.proofValid).toBe(false);
      expect(result.targetUrlValid).toBe(true);
      expect(result.reasons).toContain("PROOF_INVALID");
      expect(result.reasons).toContain(
        "REALITY_PROOF_REJECTED",
      );
    });

    it("accepts the fingerprint produced by the integrity verifier", () => {
      const artifact = validArtifact();

      const integrityVerifier =
        new Sha256BrowserRealityProofIntegrityVerifier();

      const integrity =
        integrityVerifier.fingerprint(artifact);

      const gate =
        new DefaultBrowserRealityProofVerificationGate();

      const result = gate.verify({
        artifact,
        expectedFingerprint: integrity.fingerprint,
        expectedTargetUrl: EXPECTED_TARGET_URL,
      });

      expect(result.fingerprint).toBe(
        integrity.fingerprint,
      );
      expect(result.integrityValid).toBe(true);
      expect(result.proofValid).toBe(true);
      expect(result.targetUrlValid).toBe(true);
      expect(result.verified).toBe(true);
    });

    it("rejects an artifact from a different target URL even when its fingerprint matches", () => {
      const artifact: BrowserRealityProofArtifact = {
        ...validArtifact(),
        url: "http://127.0.0.1:5174/e2e-reality.html",
      };

      const gate =
        new DefaultBrowserRealityProofVerificationGate();

      const result = gate.verify({
        artifact,
        expectedFingerprint: fingerprint(artifact),
        expectedTargetUrl: EXPECTED_TARGET_URL,
      });

      expect(result.integrityValid).toBe(true);
      expect(result.proofValid).toBe(true);
      expect(result.targetUrlValid).toBe(false);
      expect(result.verified).toBe(false);
      expect(result.reasons).toContain("TARGET_URL_INVALID");
      expect(result.reasons).toContain(
        "REALITY_PROOF_REJECTED",
      );
    });

    it("rejects a target URL with a different path", () => {
      const artifact = validArtifact();

      const gate =
        new DefaultBrowserRealityProofVerificationGate();

      const result = gate.verify({
        artifact,
        expectedFingerprint: fingerprint(artifact),
        expectedTargetUrl:
          "http://127.0.0.1:5173/e2e-reality.html",
      });

      expect(result.integrityValid).toBe(true);
      expect(result.proofValid).toBe(true);
      expect(result.targetUrlValid).toBe(false);
      expect(result.verified).toBe(false);
      expect(result.reasons).toContain("TARGET_URL_INVALID");
    });
  },
);