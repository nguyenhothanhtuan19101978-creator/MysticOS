import type {
  RealityProofVerificationHistoryIntegrityContinuityResult,
} from "./RealityProofVerificationHistoryIntegrityContinuityContract.js";

import type {
  RealityProofVerificationHistoryIntegrityEvidenceRecord,
  RealityProofVerificationHistoryIntegrityEvidenceRecordBuilder,
} from "./RealityProofVerificationHistoryIntegrityEvidenceRecordContract.js";

export class DefaultRealityProofVerificationHistoryIntegrityEvidenceRecordBuilder
  implements RealityProofVerificationHistoryIntegrityEvidenceRecordBuilder
{
  build(
    continuity: RealityProofVerificationHistoryIntegrityContinuityResult,
  ): RealityProofVerificationHistoryIntegrityEvidenceRecord {
    return {
      kind:
        "REALITY_PROOF_VERIFICATION_HISTORY_INTEGRITY_EVIDENCE",
      evidenceId: `history-integrity-${continuity.observations.join("|")}`,
      createdAt: new Date().toISOString(),
      historyLength: continuity.historyLength,
      continuous: continuity.continuous,
      validityPreserved: continuity.validityPreserved,
      identityIntegrityPreserved:
        continuity.identityIntegrityPreserved,
      orderingIntegrityPreserved:
        continuity.orderingIntegrityPreserved,
      stateIntegrityPreserved:
        continuity.stateIntegrityPreserved,
      fingerprintIntegrityPreserved:
        continuity.fingerprintIntegrityPreserved,
      observations: [...continuity.observations],
    };
  }
}
