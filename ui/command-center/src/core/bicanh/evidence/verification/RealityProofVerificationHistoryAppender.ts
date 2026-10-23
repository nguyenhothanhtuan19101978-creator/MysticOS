import type {
  RealityProofVerificationHistory,
  RealityProofVerificationHistoryAppender,
  RealityProofVerificationHistoryEntry,
} from "./RealityProofVerificationHistoryContract.js";

export class DefaultRealityProofVerificationHistoryAppender
  implements RealityProofVerificationHistoryAppender
{
  append(
    history: RealityProofVerificationHistory,
    entry: RealityProofVerificationHistoryEntry,
  ): RealityProofVerificationHistory {
    const duplicate =
      history.entries.some(
        (existing) =>
          existing.verificationId === entry.verificationId,
      );

    if (duplicate) {
      throw new Error(
        "REALITY_PROOF_VERIFICATION_HISTORY_DUPLICATE_ID",
      );
    }

    return {
      kind: "REALITY_PROOF_VERIFICATION_HISTORY",
      entries: [
        ...history.entries,
        {
          ...entry,
          reasons: [...entry.reasons],
        },
      ],
    };
  }
}
