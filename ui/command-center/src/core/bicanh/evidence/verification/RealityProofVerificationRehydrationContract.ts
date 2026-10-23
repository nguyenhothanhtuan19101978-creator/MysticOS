export interface RealityProofVerificationRehydrationInput {
  readonly serialized: string;
}

export interface RehydratedRealityProofVerification {
  readonly kind: "REALITY_PROOF_VERIFICATION_REHYDRATED";
  readonly verificationId: string;
  readonly proofFingerprint: string;
  readonly state: "VERIFIED" | "REJECTED";
  readonly verifiedAt: string;
  readonly reasons: readonly string[];
}

export interface RealityProofVerificationRehydrator {
  rehydrate(
    input: RealityProofVerificationRehydrationInput,
  ): RehydratedRealityProofVerification;
}
