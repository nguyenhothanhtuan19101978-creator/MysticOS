export interface RealityProofVerificationHistoryEntry {
  readonly verificationId: string;
  readonly proofFingerprint: string;
  readonly state: "VERIFIED" | "REJECTED";
  readonly verifiedAt: string;
  readonly reasons: readonly string[];
}

export interface RealityProofVerificationHistory {
  readonly kind: "REALITY_PROOF_VERIFICATION_HISTORY";
  readonly entries: readonly RealityProofVerificationHistoryEntry[];
}

export interface RealityProofVerificationHistoryAppender {
  append(
    history: RealityProofVerificationHistory,
    entry: RealityProofVerificationHistoryEntry,
  ): RealityProofVerificationHistory;
}
