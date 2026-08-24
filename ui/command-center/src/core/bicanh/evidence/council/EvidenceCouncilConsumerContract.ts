export interface EvidenceCouncilReview {

  readonly kind:
    "EVIDENCE_COUNCIL_REVIEW";

  readonly evidenceKind:
    string;

  readonly accepted:
    boolean;

  readonly reviewedAt:
    string;

  readonly summary:
    string;
}


export interface EvidenceCouncilConsumer<T> {

  consume(
    evidence: T,
  ): EvidenceCouncilReview;

}