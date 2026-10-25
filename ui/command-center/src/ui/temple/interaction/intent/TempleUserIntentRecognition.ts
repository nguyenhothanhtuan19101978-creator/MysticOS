import type {
  TempleInteractionIntent,
  TempleUserIntent,
} from "./TempleUserIntentRecognitionContract";

export interface TempleRawInteraction {
  event: string;

  target: string;
}

class TempleUserIntentRecognition {
  recognize(event: TempleRawInteraction): TempleInteractionIntent {
    const intent = this.resolveIntent(event.event);

    return {
      intent,

      source: event.target,

      confidence: intent === "UNKNOWN" ? 0.2 : 1,
    };
  }

  private resolveIntent(event: string): TempleUserIntent {
    switch (event) {
      case "click":
        return "CLICK";

      case "focus":
        return "FOCUS";

      case "open":
        return "OPEN";

      case "select":
        return "SELECT";

      case "navigate":
        return "NAVIGATE";

      case "reset":
        return "RESET";

      default:
        return "UNKNOWN";
    }
  }
}

export const templeUserIntentRecognition = new TempleUserIntentRecognition();
