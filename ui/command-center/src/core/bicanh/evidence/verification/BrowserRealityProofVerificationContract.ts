export interface BrowserRealityProofVerificationInput {
  readonly artifact: unknown;
  readonly expectedFingerprint: string;
  readonly expectedTargetUrl: string;
}

export interface BrowserRealityProofVerificationResult {
  readonly kind: "BROWSER_REALITY_PROOF_VERIFICATION";
  readonly verified: boolean;
  readonly integrityValid: boolean;
  readonly proofValid: boolean;
  readonly targetUrlValid: boolean;
  readonly fingerprint: string;
  readonly expectedFingerprint: string;
  readonly reasons: readonly string[];
}

export interface BrowserRealityProofVerificationGate {
  verify(
    input: BrowserRealityProofVerificationInput,
  ): BrowserRealityProofVerificationResult;
}
