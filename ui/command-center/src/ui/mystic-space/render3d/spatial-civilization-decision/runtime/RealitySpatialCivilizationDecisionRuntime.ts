import type { RealitySpatialCivilizationDecisionState } from "../contracts/RealitySpatialCivilizationDecisionState";

export class RealitySpatialCivilizationDecisionRuntime {
  decide(
    governance: number,

    intelligence: number,

    context: number,
  ): RealitySpatialCivilizationDecisionState {
    const confidence = (governance + intelligence + context) / 3;

    const priority = confidence;

    let state = "WAITING";

    if (confidence >= 0.8) {
      state = "AUTONOMOUS_DECISION";
    } else if (confidence >= 0.5) {
      state = "ASSISTED_DECISION";
    }

    return {
      decisionId: "reality-spatial-civilization-autonomous-decision",

      civilizationSource: "spatial-civilization-intelligence-governance",

      decisionConfidence: confidence,

      decisionPriority: priority,

      decisionState: state,
    };
  }
}
