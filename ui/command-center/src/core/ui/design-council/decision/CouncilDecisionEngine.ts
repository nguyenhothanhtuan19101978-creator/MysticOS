export class CouncilDecisionEngine {
  decide(reviews: readonly { approved: boolean }[]) {
    const confidence =
      reviews.length === 0
        ? 0
        : reviews.filter(review => review.approved).length / reviews.length;

    return {
      decision: confidence > 0.8 ? "APPROVE" : "REVISE",
      confidence,
    };
  }
}