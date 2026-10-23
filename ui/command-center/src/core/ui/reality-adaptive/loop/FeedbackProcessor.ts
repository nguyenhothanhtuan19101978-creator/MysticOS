interface RealityFeedback {
  issue: unknown;
}

export class FeedbackProcessor {
  process(feedback: RealityFeedback) {
    return {
      issue: feedback.issue,
      analysis: "Reality mismatch detected",
      next: "CREATE_ADAPTATION",
    };
  }
}