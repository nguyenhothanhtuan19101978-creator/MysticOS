import type { TemplePredictiveAssistance } from "./TemplePredictiveAssistanceContract";

class TempleInteractionPredictiveAssistanceLayer {
  suggest(
    surfaceId: string,

    contextAvailable: boolean,

    previousIntent?: string,
  ): TemplePredictiveAssistance {
    let suggestion: TemplePredictiveAssistance["suggestion"];

    let confidence: number;

    if (contextAvailable && previousIntent) {
      suggestion = "CONTINUE_TASK";

      confidence = 0.85;
    } else if (contextAvailable) {
      suggestion = "RESTORE_CONTEXT";

      confidence = 0.7;
    } else {
      suggestion = "WAIT_FOR_INPUT";

      confidence = 0.5;
    }

    return {
      surfaceId,

      suggestion,

      confidence,

      timestamp: Date.now(),
    };
  }
}

export const templeInteractionPredictiveAssistanceLayer =
  new TempleInteractionPredictiveAssistanceLayer();
