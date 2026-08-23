import type {
  RealityProofVerificationHistoryIntegrityPersistenceRecord,
} from "./RealityProofVerificationHistoryIntegrityPersistenceContract";

export interface RealityProofVerificationHistoryIntegrityRehydrator {
  rehydrate(
    input: string,
  ): RealityProofVerificationHistoryIntegrityPersistenceRecord;
}
