import type { RealitySpatialDecisionAdaptationState } from "../contracts/RealitySpatialDecisionAdaptationState";

export class RealitySpatialDecisionAdaptationRuntime {
  adapt(
    intelligence: number,

    memory: number,

    environment: number,
  ): RealitySpatialDecisionAdaptationState {
    const score = (intelligence + memory + environment) / 3;

    let action = "OBSERVE";

    if (score >= 0.8) {
      action = "AUTONOMOUS_ADAPT";
    } else if (score >= 0.5) {
      action = "OPTIMIZE";
    }

    return {
      decisionId: "spatial-decision-adaptation",

      intelligenceScore: intelligence,

      adaptationScore: score,

      decisionAction: action,

      confidence: score,
    };
  }
}
