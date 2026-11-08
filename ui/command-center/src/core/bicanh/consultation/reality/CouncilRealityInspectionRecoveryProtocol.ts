import type {
  CouncilRealityInspectionOperationStatus,
} from "./CouncilRealityInspectionIdempotencyStore.js";

/**
 * Conservative, read-only recovery assessment for an operation whose producer
 * may have crossed an external-effect boundary before the process stopped.
 *
 * This protocol deliberately does not mutate storage. In particular, an
 * IN_PROGRESS reservation cannot be reset or recaptured based only on age,
 * timeout, process liveness, or operator assertion.
 */
export type CouncilRealityInspectionRecoveryAssessment =
  | {
      readonly decision: "NO_PRIOR_OPERATION";
      readonly permittedAction: "START_WITH_SAME_OPERATION_ID";
      readonly requiresHumanReview: false;
    }
  | {
      readonly decision: "COMMITTED_RESULT_AVAILABLE";
      readonly permittedAction: "REPLAY_COMMITTED_RESULT";
      readonly requiresHumanReview: false;
    }
  | {
      readonly decision: "UNKNOWN_EFFECT_OUTCOME";
      readonly permittedAction: "STOP_AND_INVESTIGATE";
      readonly requiresHumanReview: true;
      readonly createdAt: string;
      readonly reason: string;
    };

/**
 * Classifies the durable status without changing it or exposing its artifact.
 * Callers must still use store.execute() for the actual idempotent operation;
 * this assessment is operational guidance, not an authorization token.
 */
export function assessCouncilRealityInspectionRecovery(
  status: CouncilRealityInspectionOperationStatus,
): CouncilRealityInspectionRecoveryAssessment {
  if (status.status === "NOT_FOUND") {
    return {
      decision: "NO_PRIOR_OPERATION",
      permittedAction: "START_WITH_SAME_OPERATION_ID",
      requiresHumanReview: false,
    };
  }

  if (status.status === "COMPLETED") {
    return {
      decision: "COMMITTED_RESULT_AVAILABLE",
      permittedAction: "REPLAY_COMMITTED_RESULT",
      requiresHumanReview: false,
    };
  }

  return {
    decision: "UNKNOWN_EFFECT_OUTCOME",
    permittedAction: "STOP_AND_INVESTIGATE",
    requiresHumanReview: true,
    createdAt: status.createdAt,
    reason: "The producer may have performed the capture before its result was committed. Do not reset the reservation or recapture under a new operation identity without independently establishing the prior effect outcome.",
  };
}
