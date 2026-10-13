import type { CouncilBicanhEvidenceBundle } from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

import type {
  CouncilEvidenceAuthorityEvaluation,
  CouncilEvidenceAuthorityEvaluatorContract,
} from "./CouncilEvidenceAuthorityEvaluatorContract";

export class CouncilEvidenceAuthorityEvaluator implements CouncilEvidenceAuthorityEvaluatorContract {
  evaluate(
    bundle: CouncilBicanhEvidenceBundle | null,
  ): CouncilEvidenceAuthorityEvaluation {
    if (bundle === null) {
      return {
        state: "UNAVAILABLE",
        authoritative: false,
        complete: false,
        available: false,
        reasons: ["BICANH_EVIDENCE_BUNDLE_MISSING"],
      };
    }

    const available = bundle.available === true;

    const contentAvailable = bundle.content?.available === true;

    const runtimeAvailable = bundle.runtime?.available === true;

    const fileEvidenceAvailable = bundle.fileEvidence?.available === true;

    const manifestComplete = bundle.manifest.complete === true;

    const proof = bundle.realityProofVerification;

    const realityProofRejected =
      !proof ||
      proof.verified !== true ||
      proof.integrityValid !== true ||
      proof.proofValid !== true ||
      proof.targetUrlValid !== true ||

      !Array.isArray(proof.reasons) ||
      !proof.reasons.includes(
        "REALITY_PROOF_ATTESTATION_SIGNATURE_VALID",
      ) ||
      typeof proof.fingerprint !== "string" ||
      proof.fingerprint.trim().length === 0 ||
      typeof proof.expectedFingerprint !== "string" ||
      proof.expectedFingerprint.trim().length === 0 ||
      proof.fingerprint !== proof.expectedFingerprint;

    const complete =
      available &&
      contentAvailable &&
      runtimeAvailable &&
      fileEvidenceAvailable &&
      manifestComplete &&
      !realityProofRejected;

    if (!available) {
      return {
        state: "UNAVAILABLE",
        authoritative: false,
        complete: false,
        available: false,
        reasons: ["BICANH_EVIDENCE_BUNDLE_UNAVAILABLE"],
      };
    }

    if (realityProofRejected) {
      return {
        state: "INCOMPLETE",
        authoritative: false,
        complete: false,
        available: true,
        reasons: ["BICANH_REALITY_PROOF_REJECTED"],
      };
    }

    if (!complete) {
      const reasons: string[] = [];

      if (!contentAvailable) {
        reasons.push("BICANH_CONTENT_UNAVAILABLE");
      }

      if (!runtimeAvailable) {
        reasons.push("BICANH_RUNTIME_UNAVAILABLE");
      }

      if (!fileEvidenceAvailable) {
        reasons.push("BICANH_FILE_EVIDENCE_UNAVAILABLE");
      }

      if (!manifestComplete) {
        reasons.push("BICANH_EVIDENCE_MANIFEST_INCOMPLETE");
      }

      return {
        state: "INCOMPLETE",
        authoritative: false,
        complete: false,
        available: true,
        reasons,
      };
    }

    return {
      state: "AUTHORITATIVE",
      authoritative: true,
      complete: true,
      available: true,
      reasons: ["BICANH_EVIDENCE_AUTHORITATIVE"],
    };
  }
}

export const councilEvidenceAuthorityEvaluator =
  new CouncilEvidenceAuthorityEvaluator();
