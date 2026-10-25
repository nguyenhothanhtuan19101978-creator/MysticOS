import type { TempleInteractionSafetyBoundary } from "./TempleInteractionSafetyBoundaryContract";

class TempleInteractionAutonomousSafetyBoundaryLayer {
  evaluate(
    requestId: string,

    surfaceId: string,

    humanApproved: boolean,
  ): TempleInteractionSafetyBoundary {
    if (!humanApproved) {
      return {
        requestId,

        surfaceId,

        decision: "BLOCKED",

        reason: "Human approval required",

        timestamp: Date.now(),
      };
    }

    if (surfaceId === "unknown") {
      return {
        requestId,

        surfaceId,

        decision: "BLOCKED",

        reason: "Unknown surface blocked",

        timestamp: Date.now(),
      };
    }

    return {
      requestId,

      surfaceId,

      decision: "APPROVED",

      reason: "Safety boundary passed",

      timestamp: Date.now(),
    };
  }
}

export const templeInteractionAutonomousSafetyBoundaryLayer =
  new TempleInteractionAutonomousSafetyBoundaryLayer();
