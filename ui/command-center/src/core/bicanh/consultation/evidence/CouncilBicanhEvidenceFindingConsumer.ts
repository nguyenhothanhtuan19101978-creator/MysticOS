import type { CouncilBicanhEvidenceBundle } from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

import type { CouncilBicanhEvidenceFinding } from "./CouncilBicanhEvidenceFindingContract";

export class CouncilBicanhEvidenceFindingConsumer {
  assess(bundle: CouncilBicanhEvidenceBundle): CouncilBicanhEvidenceFinding {
    const contentAvailable = bundle.content.available === true;

    const runtimeAvailable = bundle.runtime.available === true;

    const manifestComplete = bundle.manifest.complete === true;

    const fileEvidenceContent =
      bundle.fileEvidence.available === true &&
      bundle.fileEvidence.evidence !== null
        ? bundle.fileEvidence.evidence.content
        : null;

    const rendering = bundle.runtime.rendering.hasRenderableSurface;

    const online = bundle.runtime.runtime.online;

    const errors = bundle.runtime.health.errors;

    /*
     * Reality Proof must be verified before the evidence
     * finding can be classified as OBSERVED.
     */
    const realityProof = bundle.realityProofVerification;

    const fingerprint = realityProof?.fingerprint;

    const expectedFingerprint = realityProof?.expectedFingerprint;

    const realityProofVerified =
      realityProof !== null &&
      realityProof !== undefined &&
      realityProof.verified === true &&
      realityProof.integrityValid === true &&
      realityProof.proofValid === true &&
      realityProof.targetUrlValid === true &&
      typeof fingerprint === "string" &&
      fingerprint.trim().length > 0 &&
      typeof expectedFingerprint === "string" &&
      expectedFingerprint.trim().length > 0 &&
      fingerprint === expectedFingerprint &&
      Array.isArray(realityProof.reasons) &&
      realityProof.reasons.includes(
        "REALITY_PROOF_ATTESTATION_SIGNATURE_VALID",
      );

    let assessment: CouncilBicanhEvidenceFinding["assessment"];

    let severity: CouncilBicanhEvidenceFinding["severity"];

    let finding: string;

    let recommendation: string;

    const runtimeObservable =
      contentAvailable &&
      runtimeAvailable &&
      manifestComplete &&
      rendering === true &&
      online === true &&
      errors.length === 0;

    if (runtimeObservable && realityProofVerified) {
      assessment = "OBSERVED";
      severity = "INFO";

      finding =
        "Bí Cảnh Reality evidence is complete, runtime is observable, and Reality Proof attestation is verified.";

      recommendation = "Proceed with Council Reality assessment.";
    } else if (
      contentAvailable ||
      runtimeAvailable ||
      bundle.available === true
    ) {
      assessment = "PARTIAL";
      severity = "WARNING";

      finding = realityProofVerified
        ? "Evidence exists but Reality state is incomplete."
        : "Evidence exists, but Reality Proof is missing, invalid, or lacks a valid attestation signature.";

      recommendation = realityProofVerified
        ? "Inspect missing runtime, manifest, or health signals."
        : "Obtain and verify a valid Reality Proof attestation before accepting an OBSERVED finding.";
    } else {
      assessment = "UNAVAILABLE";
      severity = "CRITICAL";

      finding = "Council cannot observe Bí Cảnh Reality.";

      recommendation =
        "Restore Evidence Capture and obtain a verifiable Reality Proof attestation.";
    }

    return {
      kind: "COUNCIL_BICANH_EVIDENCE_FINDING",

      checkpoint: bundle.checkpoint,

      assessment,

      severity,

      evidenceAvailable: bundle.available,

      contentAvailable,

      fileEvidenceContent,

      runtimeAvailable,

      manifestComplete,

      runtimeSource: bundle.runtime.source.url,

      runtimeRendering: rendering,

      runtimeOnline: online,

      runtimeHealthErrors: errors,

      runtimeHealthWarnings: bundle.runtime.health.warnings,

      capturedAt: bundle.capturedAt,

      finding,

      recommendation,
    };
  }
}

export { CouncilBicanhEvidenceFindingConsumer as DefaultCouncilBicanhEvidenceFindingConsumer };
