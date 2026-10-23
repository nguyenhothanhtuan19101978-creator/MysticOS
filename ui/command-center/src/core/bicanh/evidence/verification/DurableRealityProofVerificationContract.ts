export interface DurableRealityProofVerification {
  readonly kind: "DURABLE_REALITY_PROOF_VERIFICATION";
  readonly verified: boolean;
  /** True when the normalized target baseline fingerprint matches configured trust. */
  readonly integrityValid: boolean;
  readonly proofValid: boolean;
  readonly targetUrlValid: boolean;
  /** Observed MYSTICOS_REALITY_TARGET_FINGERPRINT_V1 baseline fingerprint. */
  readonly fingerprint: string;
  /** Independently provisioned baseline; never derived from the current capture. */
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
