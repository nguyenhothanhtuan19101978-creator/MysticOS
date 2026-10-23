interface DecisionRecommendation {
  requiresGovernance: boolean;
  [key: string]: unknown;
}

export class RealityDecisionGovernanceBoundary {
  static validate(recommendation: DecisionRecommendation) {
    return {
      approved: false as const,
      requiresReview: recommendation.requiresGovernance,
      reason: "decision intelligence requires governance gate",
      recommendation,
    };
  }
}