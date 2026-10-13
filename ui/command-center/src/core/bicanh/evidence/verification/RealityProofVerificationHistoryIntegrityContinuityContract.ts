import type {
  RealityProofVerificationHistoryIntegrityPersistenceRecord,
} from "./RealityProofVerificationHistoryIntegrityPersistenceContract.js";

export interface RealityProofVerificationHistoryIntegrityContinuityInput {
  readonly original: RealityProofVerificationHistoryIntegrityPersistenceRecord;
  readonly rehydrated: RealityProofVerificationHistoryIntegrityPersistenceRecord;
}

export interface RealityProofVerificationHistoryIntegrityContinuityResult {
  readonly kind: "REALITY_PROOF_VERIFICATION_HISTORY_INTEGRITY_CONTINUITY";
  readonly continuous: boolean;
  readonly validityPreserved: boolean;
  readonly historyLength: number;
  readonly historyLengthPreserved: boolean;
  readonly identityIntegrityPreserved: boolean;
  readonly orderingIntegrityPreserved: boolean;
  readonly stateIntegrityPreserved: boolean;
  readonly fingerprintIntegrityPreserved: boolean;
  readonly observations: readonly string[];
}

export interface RealityProofVerificationHistoryIntegrityContinuityVerifier {
  verify(
    input: RealityProofVerificationHistoryIntegrityContinuityInput,
  ): RealityProofVerificationHistoryIntegrityContinuityResult;
}
