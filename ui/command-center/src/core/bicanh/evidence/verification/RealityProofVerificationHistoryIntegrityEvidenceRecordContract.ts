import type {
  RealityProofVerificationHistoryIntegrityContinuityResult,
} from "./RealityProofVerificationHistoryIntegrityContinuityContract.js";

export interface RealityProofVerificationHistoryIntegrityEvidenceRecord {
  readonly kind:
    "REALITY_PROOF_VERIFICATION_HISTORY_INTEGRITY_EVIDENCE";
  readonly evidenceId: string;
  readonly createdAt: string;
  readonly historyLength: number;
  readonly continuous: boolean;
  readonly validityPreserved: boolean;
  readonly identityIntegrityPreserved: boolean;
  readonly orderingIntegrityPreserved: boolean;
  readonly stateIntegrityPreserved: boolean;
  readonly fingerprintIntegrityPreserved: boolean;
  readonly observations: readonly string[];
}

export interface RealityProofVerificationHistoryIntegrityEvidenceRecordBuilder {
  build(
    continuity: RealityProofVerificationHistoryIntegrityContinuityResult,
  ): RealityProofVerificationHistoryIntegrityEvidenceRecord;
}
