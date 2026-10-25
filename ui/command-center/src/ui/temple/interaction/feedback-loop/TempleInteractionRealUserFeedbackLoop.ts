import type { TempleInteractionFeedback } from "./TempleInteractionFeedbackLoopContract";

class TempleInteractionRealUserFeedbackLoop {
  private history: TempleInteractionFeedback[] = [];

  receive(
    surfaceId: string,

    message: string,
  ) {
    const feedback: TempleInteractionFeedback = {
      surfaceId,

      state: "RECEIVED",

      message,

      timestamp: Date.now(),
    };

    this.history.push(feedback);

    return feedback;
  }

  respond(
    surfaceId: string,

    message: string,
  ) {
    const feedback: TempleInteractionFeedback = {
      surfaceId,

      state: "RESPONDED",

      message,

      timestamp: Date.now(),
    };

    this.history.push(feedback);

    return feedback;
  }

  latest(surfaceId: string) {
    return this.history

      .filter((item) => item.surfaceId === surfaceId)

      .pop();
  }
}

export const templeInteractionRealUserFeedbackLoop =
  new TempleInteractionRealUserFeedbackLoop();
