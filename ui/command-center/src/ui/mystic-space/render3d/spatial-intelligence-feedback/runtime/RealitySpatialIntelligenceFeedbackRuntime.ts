import type { RealitySpatialIntelligenceFeedbackState } from "../contracts/RealitySpatialIntelligenceFeedbackState";

export class RealitySpatialIntelligenceFeedbackRuntime {
  process(
    decision: string,

    adaptation: number,

    environment: number,
  ): RealitySpatialIntelligenceFeedbackState {
    const evolution = (adaptation + environment) / 2;

    let state = "MONITOR";

    if (evolution >= 0.8) {
      state = "EVOLVING";
    } else if (evolution >= 0.5) {
      state = "ADJUSTING";
    }

    return {
      feedbackId: "reality-spatial-feedback-loop",

      previousDecision: decision,

      feedbackSignal: environment,

      evolutionScore: evolution,

      loopState: state,
    };
  }
}
