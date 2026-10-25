import type {
  TempleVisualFeedbackIntent,
  TempleFeedbackState,
} from "./TempleInteractionFeedbackContract";

class TempleInteractionFeedbackOrchestrator {
  create(
    surfaceId: string,

    state: TempleFeedbackState,

    reason: string,
  ): TempleVisualFeedbackIntent {
    const intensity =
      state === "ACTIVE"
        ? 1
        : state === "FOCUS"
          ? 0.6
          : state === "SELECTED"
            ? 0.85
            : 0.2;

    return {
      surfaceId,

      state,

      intensity,

      reason,
    };
  }
}

export const templeInteractionFeedbackOrchestrator =
  new TempleInteractionFeedbackOrchestrator();
