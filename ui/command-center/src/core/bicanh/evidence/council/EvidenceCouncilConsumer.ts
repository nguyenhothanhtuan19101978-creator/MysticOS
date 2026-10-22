import type {
  EvidenceCouncilConsumer,
  EvidenceCouncilReview,
} from "./EvidenceCouncilConsumerContract.js";

export class DefaultEvidenceCouncilConsumer<
  T,
> implements EvidenceCouncilConsumer<T> {
  consume(evidence: T): EvidenceCouncilReview {
    return {
      kind: "EVIDENCE_COUNCIL_REVIEW",

      evidenceKind: typeof evidence,

      accepted: true,

      reviewedAt: new Date().toISOString(),

      summary: "Evidence received and available for council review",
    };
  }
}
