import type {
  AttentionLevel,
  AttentionState
} from "./AttentionState";

export interface AttentionAdaptationResult {
  previous: AttentionLevel;
  current: AttentionLevel;
  reason: string;
  authority: "PERCEPTION_ONLY";
}

export class DynamicAttentionController {

  adapt(
    previous: AttentionState,
    signalIntensity: number
  ): AttentionAdaptationResult {

    let next: AttentionLevel = previous.level;

    if (signalIntensity >= 0.8) {
      next = "HIGH";
    } else if (signalIntensity >= 0.4) {
      next = "MEDIUM";
    } else {
      next = "LOW";
    }

    return {
      previous: previous.level,
      current: next,
      reason: "SIGNAL_CHANGE",
      authority: "PERCEPTION_ONLY"
    };
  }
}
