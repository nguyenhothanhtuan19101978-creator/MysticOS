import type { RealityCollectiveInsight } from "../RealityCollectiveInsight";

export class RealityCollectiveIntelligenceBoundary {
  static validate(insight: RealityCollectiveInsight) {
    return {
      approved: false,
      requiresGovernance: true,
      reason: "collective intelligence requires governance review",
      insight
    };
  }
}
