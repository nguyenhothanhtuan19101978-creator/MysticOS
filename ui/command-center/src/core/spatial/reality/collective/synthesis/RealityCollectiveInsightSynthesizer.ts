import type { RealityCollectiveIntelligenceState } from "../RealityCollectiveIntelligenceState";

export class RealityCollectiveInsightSynthesizer {
  static synthesize(state: RealityCollectiveIntelligenceState) {
    return {
      civilizationId: state.civilizationId,
      collectiveScore: state.collectiveScore,
      insight: state.intelligenceLevel,
      timestamp: state.timestamp
    };
  }
}
