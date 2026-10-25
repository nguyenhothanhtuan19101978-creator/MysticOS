import type { TempleHumanAIGovernanceRuntimeDecision } from "./TempleHumanAIGovernanceRuntimeContract";

class TempleInteractionUnifiedHumanAIGovernanceRuntime {
  evaluate(
    requestId: string,

    surfaceId: string,

    humanApproved: boolean,

    safetyApproved: boolean,
  ): TempleHumanAIGovernanceRuntimeDecision {
    if (!humanApproved) {
      return {
        requestId,

        surfaceId,

        state: "REQUEST",

        message: "Waiting for human decision",

        timestamp: Date.now(),
      };
    }

    if (!safetyApproved) {
      return {
        requestId,

        surfaceId,

        state: "HUMAN_APPROVED",

        message: "Safety validation required",

        timestamp: Date.now(),
      };
    }

    return {
      requestId,

      surfaceId,

      state: "EXECUTABLE",

      message: "Governed interaction approved",

      timestamp: Date.now(),
    };
  }
}

export const templeInteractionUnifiedHumanAIGovernanceRuntime =
  new TempleInteractionUnifiedHumanAIGovernanceRuntime();
