export class RealityCollectiveIntelligenceBoundary {
  static validate(insight: unknown) {
    return {
      approved: false as const,
      requiresGovernance: true as const,
      reason: "collective intelligence requires governance review",
      insight,
    };
  }
}