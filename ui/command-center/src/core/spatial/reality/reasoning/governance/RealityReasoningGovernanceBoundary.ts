export class RealityReasoningGovernanceBoundary {
  static validate(insight: unknown) {
    return {
      approved: false,
      requiresReview: true,
      reason: "reasoning insight requires governance validation",
      insight,
    };
  }
}