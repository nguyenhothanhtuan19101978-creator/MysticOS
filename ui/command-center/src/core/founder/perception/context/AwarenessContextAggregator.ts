import type {
  AwarenessContextRecord
} from "./AwarenessContextRecord";

export interface AwarenessInput {
  statusTrend?: "CHANGING";
  temporalTrend?: "EVOLVING";
}

export class AwarenessContextAggregator {

  aggregate(
    signals: AwarenessInput[]
  ): AwarenessContextRecord {

    const evolving =
      signals.some(
        signal =>
          signal.temporalTrend === "EVOLVING"
      );

    const changing =
      signals.some(
        signal =>
          signal.statusTrend === "CHANGING"
      );

    return {
      source: "MYSTIC_EYE",
      type: "AWARENESS_CONTEXT_RECORD",

      context: {
        signalCount: signals.length,
        state:
          evolving
            ? "EVOLVING"
            : changing
              ? "CHANGING"
              : "STABLE"
      },

      timestamp:
        new Date().toISOString(),

      authority:
        "PERCEPTION_ONLY"
    };
  }
}
