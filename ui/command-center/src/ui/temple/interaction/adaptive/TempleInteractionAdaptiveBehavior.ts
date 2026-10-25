import type { TempleAdaptiveDecision } from "./TempleAdaptiveBehaviorContract";

class TempleInteractionAdaptiveBehavior {
  evaluate(
    surfaceId: string,

    historyCount: number,
  ): TempleAdaptiveDecision {
    let behavior: TempleAdaptiveDecision["behavior"];

    let confidence: number;

    if (historyCount === 0) {
      behavior = "FIRST_VISIT";

      confidence = 0.5;
    } else if (historyCount >= 5) {
      behavior = "FREQUENT";

      confidence = 0.9;
    } else {
      behavior = "RETURNING";

      confidence = 0.7;
    }

    return {
      surfaceId,

      behavior,

      confidence,
    };
  }
}

export const templeInteractionAdaptiveBehavior =
  new TempleInteractionAdaptiveBehavior();
