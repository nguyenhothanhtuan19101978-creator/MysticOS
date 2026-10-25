import type { RealitySpatialIntelligenceState } from "../contracts/RealitySpatialIntelligenceState";

export class RealitySpatialIntelligenceRuntime {
  evaluate(
    environmentFeedback: number,

    materialEvolution: number,

    energyResonance: number,
  ): RealitySpatialIntelligenceState {
    const awareness =
      (environmentFeedback + materialEvolution + energyResonance) / 3;

    let mode = "OBSERVE";

    if (awareness >= 0.75) {
      mode = "ADAPT";
    } else if (awareness >= 0.45) {
      mode = "LEARN";
    }

    return {
      spatialAwareness: awareness,

      worldUnderstanding: environmentFeedback,

      adaptationSignal: materialEvolution,

      intelligenceLevel: energyResonance,

      decisionMode: mode,
    };
  }
}
