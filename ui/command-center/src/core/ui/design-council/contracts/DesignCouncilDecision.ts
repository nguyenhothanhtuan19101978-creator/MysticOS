export interface DesignCouncilReview {
  reviewer: string;
  approved: boolean;
  report: unknown;
}

export interface DesignCouncilDecision {
  issue: string;
  reviews: DesignCouncilReview[];
  decision: "WAIT" | "APPROVE" | "REVISE";
}