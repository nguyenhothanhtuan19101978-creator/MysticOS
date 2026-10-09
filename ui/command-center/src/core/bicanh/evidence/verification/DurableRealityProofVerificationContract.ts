export interface DurableRealityProofVerification {
  readonly kind: "DURABLE_REALITY_PROOF_VERIFICATION";
  readonly verified: boolean;
  readonly integrityValid: boolean;
  readonly proofValid: boolean;
  readonly targetUrlValid: boolean;
  readonly fingerprint: string;
  readonly expectedFingerprint: string;
  readonly verifiedAt: string;
  readonly reasons: readonly string[];
}

export interface DurableRealityProofVerificationBuilder {
  build(
    result: {
      readonly verified: boolean;
      readonly integrityValid: boolean;
      readonly proofValid: boolean;
      readonly targetUrlValid: boolean;
      readonly fingerprint: string;
      readonly expectedFingerprint: string;
      readonly reasons: readonly string[];
    },
    verifiedAt?: string,
  ): DurableRealityProofVerification;
}
