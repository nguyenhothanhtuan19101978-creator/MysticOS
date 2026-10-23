import type { ContinuationPlan } from "./ContinuationPlan";
import type { ContinuationSignal } from "./ContinuationSignal";

export class AutonomousContinuationPlanner {
  public createPlan(
    signal: ContinuationSignal
  ): ContinuationPlan {
    const priority =
      signal.reflectionScore < 0.5
        ? "HIGH"
        : signal.detectedGap
          ? "MEDIUM"
          : "LOW";

    return {
      id: `continuation-${Date.now()}`,

      source: "AUTONOMOUS_CONTINUATION_PLANNER",

      objective:
        signal.suggestedDirection ??
        `Continue improvement after ${signal.completedTask}`,

      rationale:
        signal.detectedGap ??
        "Generated from completed task reflection analysis.",

      priority,

      confidence:
        Math.min(
          Math.max(signal.reflectionScore, 0),
          1
        ),

      requiresFounderApproval: true,

      createdAt: Date.now()
    };
  }
}