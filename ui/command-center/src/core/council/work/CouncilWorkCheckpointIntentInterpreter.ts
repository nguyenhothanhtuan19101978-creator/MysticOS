import type { CouncilWorkIntent } from "./CouncilWorkIntentSource";
import type { CouncilWorkCheckpoint } from "./CouncilWorkCheckpointContract";

export type CouncilWorkCheckpointInterpretation =
  | {
      readonly status: "RESUME";
      readonly intent: CouncilWorkIntent;
      readonly reason: "VALID_PENDING_CHECKPOINT";
    }
  | {
      readonly status: "WAIT";
      readonly reason:
        | "NO_CHECKPOINT"
        | "CHECKPOINT_NOT_PENDING"
        | "CHECKPOINT_SEMANTICS_INCOMPLETE"
        | "CHECKPOINT_RESULT_NOT_AUTHORITATIVE";
    };

/**
 * Interprets durable state into an existing CouncilWorkIntent.
 * It does not grant authority from the stored result: activation obtains a
 * fresh SecurityContext and the normal work loop reacquires/revalidates evidence.
 */
export class CouncilWorkCheckpointIntentInterpreter {
  interpret(
    checkpoint: CouncilWorkCheckpoint | null,
  ): CouncilWorkCheckpointInterpretation {
    if (checkpoint === null) {
      return { status: "WAIT", reason: "NO_CHECKPOINT" };
    }

    if (
      checkpoint.phase !== "RUNNING" &&
      checkpoint.phase !== "CONTINUATION_PENDING"
    ) {
      return { status: "WAIT", reason: "CHECKPOINT_NOT_PENDING" };
    }

    const request = checkpoint.request;

    if (
      Object.prototype.hasOwnProperty.call(request, "securityContext") ||
      (
        request.realityInspection !== undefined &&
        request.realityInspection !== null
      ) ||
      request.workId !== checkpoint.workId ||
      (
        checkpoint.workId !== checkpoint.rootWorkId &&
        !checkpoint.workId.startsWith(`${checkpoint.rootWorkId}/`)
      ) ||
      request.workId.trim().length === 0 ||
      request.requester.trim().length === 0 ||
      request.objective.trim().length === 0 ||
      request.question.trim().length === 0 ||
      request.checkpoint.trim().length === 0 ||
      (
        request.resource !== undefined &&
        request.resource.trim().length === 0
      )
    ) {
      return { status: "WAIT", reason: "CHECKPOINT_SEMANTICS_INCOMPLETE" };
    }

    const result = checkpoint.result;

    // If a result snapshot is present, validate its authority and provenance
    // even for RUNNING checkpoints. This protects in-memory stores and makes
    // resume eligibility independent of how the checkpoint was loaded.
    if (
      result !== null &&
      (
        result.authority.authoritative !== true ||
        result.authority.complete !== true ||
        result.authority.available !== true ||
        result.authority.state !== "AUTHORITATIVE" ||
        !Array.isArray(result.authority.reasons) ||
        !result.authority.reasons.includes("BICANH_EVIDENCE_AUTHORITATIVE") ||
        result.evidenceAvailable !== true ||
        result.checkpoint !== request.checkpoint ||
        result.evidenceProvenance.checkpoint !== request.checkpoint ||
        !Array.isArray(result.evidenceProvenance.authorityReasons) ||
        !result.evidenceProvenance.authorityReasons.includes("BICANH_EVIDENCE_AUTHORITATIVE") ||
        (
          request.resource !== undefined &&
          result.evidenceProvenance.resource !== request.resource
        )
      )
    ) {
      return {
        status: "WAIT",
        reason: "CHECKPOINT_RESULT_NOT_AUTHORITATIVE",
      };
    }

    if (checkpoint.phase === "CONTINUATION_PENDING" && (
      result === null ||
      result.nextWork.length === 0
    )) {
      return {
        status: "WAIT",
        reason: "CHECKPOINT_RESULT_NOT_AUTHORITATIVE",
      };
    }

    return {
      status: "RESUME",
      reason: "VALID_PENDING_CHECKPOINT",
      intent: {
        // Preserve the existing work identity; a fresh queue may replay it.
        intentId: request.workId,
        requester: request.requester,
        objective: request.objective,
        question: request.question,
        checkpoint: request.checkpoint,
        resource: request.resource,
        resumeRootWorkId: checkpoint.rootWorkId,
      },
    };
  }
}
