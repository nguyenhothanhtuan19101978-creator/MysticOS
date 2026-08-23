export interface RealityProofVerificationHistoryIntegrityPersistenceRecord {
  readonly kind: "REALITY_PROOF_VERIFICATION_HISTORY_INTEGRITY_PERSISTED";
  readonly valid: boolean;
  readonly historyLength: number;
  readonly identitiesUnique: boolean;
  readonly orderingValid: boolean;
  readonly verificationStatesConsistent: boolean;
  readonly proofFingerprintsConsistent: boolean;
  readonly observations: readonly string[];
}

export interface RealityProofVerificationHistoryIntegrityPersistence {
  serialize(
    result: RealityProofVerificationHistoryIntegrityPersistenceRecord,
  ): string;

  deserialize(
    serialized: string,
  ): RealityProofVerificationHistoryIntegrityPersistenceRecord;
}
