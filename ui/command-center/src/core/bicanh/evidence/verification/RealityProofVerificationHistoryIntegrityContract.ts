export interface RealityProofVerificationHistoryIntegrityInput {
  readonly history: readonly {
    readonly identity: string;
    readonly state: "VERIFIED" | "REJECTED";
    readonly proofFingerprint: string;
    readonly verifiedAt: string;
  }[];
}

export interface RealityProofVerificationHistoryIntegrityResult {
  readonly kind: "REALITY_PROOF_VERIFICATION_HISTORY_INTEGRITY";
  readonly valid: boolean;
  readonly historyLength: number;
  readonly identitiesUnique: boolean;
  readonly orderingValid: boolean;
  readonly verificationStatesConsistent: boolean;
  readonly proofFingerprintsConsistent: boolean;
  readonly observations: readonly string[];
}

export interface RealityProofVerificationHistoryIntegrityVerifier {
  verify(
    input: RealityProofVerificationHistoryIntegrityInput,
  ): RealityProofVerificationHistoryIntegrityResult;
}
