export interface RealityProofVerificationContinuityInput {
  readonly original: {
    readonly verificationId: string;
    readonly proofFingerprint: string;
    readonly state: "VERIFIED" | "REJECTED";
    readonly verifiedAt: string;
    readonly reasons: readonly string[];
  };

  readonly rehydrated: {
    readonly verificationId: string;
    readonly proofFingerprint: string;
    readonly state: "VERIFIED" | "REJECTED";
    readonly verifiedAt: string;
    readonly reasons: readonly string[];
  };
}

export interface RealityProofVerificationContinuity {
  readonly kind: "REALITY_PROOF_VERIFICATION_CONTINUITY";
  readonly continuous: boolean;
  readonly identityPreserved: boolean;
  readonly fingerprintPreserved: boolean;
  readonly statePreserved: boolean;
  readonly provenancePreserved: boolean;
  readonly reasons: readonly string[];
}

export interface RealityProofVerificationContinuityVerifier {
  verify(
    input: RealityProofVerificationContinuityInput,
  ): RealityProofVerificationContinuity;
}
