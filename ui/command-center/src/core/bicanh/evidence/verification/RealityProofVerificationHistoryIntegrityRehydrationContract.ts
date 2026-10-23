import type {
  RealityProofVerificationHistoryIntegrityPersistenceRecord,
} from "./RealityProofVerificationHistoryIntegrityPersistenceContract.js";

export interface RealityProofVerificationHistoryIntegrityRehydrator {
  rehydrate(
    input: string,
  ): RealityProofVerificationHistoryIntegrityPersistenceRecord;
}
