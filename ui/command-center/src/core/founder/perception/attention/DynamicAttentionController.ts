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

    const next: AttentionLevel =
      signalIntensity >= 0.8
        ? "HIGH"
        : signalIntensity >= 0.4
          ? "MEDIUM"
          : "LOW";

    return {
      previous: previous.level,
      current: next,
      reason: "SIGNAL_CHANGE",
      authority: "PERCEPTION_ONLY"
    };
  }
}
