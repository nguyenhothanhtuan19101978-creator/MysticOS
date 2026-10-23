import type { CouncilRealityInspectionProvider } from "../../../consultation/reality/CouncilRealityInspectionProvider";
import type { BrowserRealityProofArtifact } from "../../artifact/BrowserRealityProofArtifactContract";
import type { CouncilBicanhRealityProofVerificationProvider } from "../CouncilBicanhRealityProofVerificationProvider";
import type { DurableRealityProofVerification } from "../DurableRealityProofVerificationContract";

/**
 * Test-only trusted proof fixture for exercising downstream evidence/work contracts.
 * This does not perform cryptographic attestation and must never be used in runtime code.
 */
export function createTestRealityProofVerificationProvider(): CouncilBicanhRealityProofVerificationProvider {
  const verification: DurableRealityProofVerification = {
    kind: "DURABLE_REALITY_PROOF_VERIFICATION",
    verified: true,
    integrityValid: true,
    proofValid: true,
    targetUrlValid: true,
    fingerprint: "a".repeat(64),
    expectedFingerprint: "a".repeat(64),
    verifiedAt: new Date().toISOString(),
    reasons: [
      "REALITY_PROOF_ATTESTATION_SIGNATURE_VALID",
      "TEST_ONLY_REALITY_PROOF_FIXTURE",
    ],
  };

  return {
    verify: async () => verification,
  };
}

/** Deterministic test-only fixture; this is not a live browser attestation. */
export function createTestCouncilRealityInspectionProvider(): CouncilRealityInspectionProvider {
  return {
    async inspect(): Promise<BrowserRealityProofArtifact> {
      return {
        kind: "BROWSER_REALITY_PROOF_ARTIFACT",
        version: "1.0",
        proofId: "MCK-TEST-REALITY-INSPECTION-FIXTURE",
        valid: true,
        source: "REAL_BROWSER_SCREENSHOT",
        url: "http://localhost:3000/",
        title: "Council Test Reality Ready",
        capturedAt: new Date().toISOString(),
        content: {
          visibleText: "Council Test Reality Ready",
          headings: ["Council Test Reality Ready"],
          counts: { headings: 1, interactive: 0, totalElements: 1 },
        },
        viewport: { width: 1041, height: 477 },
        realityState: "OBSERVED",
        confidence: "HIGH",
        signals: ["TEST_ONLY_REALITY_INSPECTION_FIXTURE"],
        proof: {
          screenshotPresent: true,
          pngSignatureValid: true,
          viewportValid: true,
          browserRealityReachable: true,
          evidenceAccepted: true,
        },
      };
    },
  };
}

/**
 * Explicit DOM fixture for tests that exercise the runtime-rendering predicate.
 * This is test setup only; it does not attest to a live browser or Reality Proof.
 */
export function prepareTestRealitySurface(): void {
  if (typeof document === "undefined" || !document.body) {
    throw new Error(
      "prepareTestRealitySurface requires the Vitest DOM environment",
    );
  }
  const selectors = [
    "canvas",
    "svg",
    "img",
    "video",
    "[data-mystic-reality]",
    "[data-mystic-reality-surface]",
    "[data-reality-surface]",
    "[data-reality-3d-surface]",
    "main",
    "[role='main']",
  ].join(",");
  if (!document.body.querySelector(selectors)) {
    document.body.innerHTML = '<main data-mystic-reality="true"></main>';
  }
}
