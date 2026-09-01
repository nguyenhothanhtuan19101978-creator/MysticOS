
import {
  CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation,
} from "./CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation";

import {
  CouncilDecisionContextWorkingMemoryRuntime,
} from "../memory/CouncilDecisionContextWorkingMemoryRuntime";

import {
  councilAutonomousEvidenceAcquisition,
} from "./CouncilAutonomousEvidenceAcquisition";

import type {
  CouncilBicanhAutonomousEvidenceWorkRequest,
  CouncilBicanhAutonomousEvidenceWorkResponse,
} from "./CouncilBicanhAutonomousEvidenceWorkContract";

import type {
  CouncilBicanhAutonomousEvidenceWorkLifecycle,
} from "./CouncilBicanhAutonomousEvidenceWorkLifecycleContract";

export class CouncilBicanhAutonomousEvidenceWorkInvocation {
  private readonly workingMemory:
    CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation;

  private readonly acquisition =
    councilAutonomousEvidenceAcquisition;

  constructor(
    workingMemory?:
      CouncilDecisionContextWorkingMemoryRuntime,
  ) {
    this.workingMemory =
      new CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation(
        workingMemory,
      );
  }

  async invoke(
    request:
      CouncilBicanhAutonomousEvidenceWorkRequest,
  ):
    Promise<CouncilBicanhAutonomousEvidenceWorkResponse> {
    const createdAt =
      new Date().toISOString();

    let lifecycle:
      CouncilBicanhAutonomousEvidenceWorkLifecycle = {
      workId:
        request.workId,

      objective:
        request.objective,

      status:
        "CREATED",

      createdAt,
    };

    lifecycle = {
      ...lifecycle,

      status:
        "RUNNING",

      startedAt:
        new Date().toISOString(),
    };

    try {
      /*
       * =========================================================
       * STEP 1 — AUTONOMOUS EVIDENCE ACQUISITION
       *
       * Council MUST determine whether authoritative evidence
       * exists before establishing decision context.
       *
       * The acquisition layer is the canonical source for the
       * evidence bundle consumed by Autonomous Evidence Work.
       * =========================================================
       */

      const acquisition =
        await this.acquisition.acquire({
          requester:
            request.requester,

          workId:
            request.workId,

          objective:
            request.objective,

          question:
            request.question,

          checkpoint:
            request.checkpoint,

          resource:
            request.resource,
        });

      /*
       * Autonomous acquisition is required for this Work path.
       *
       * If authoritative evidence cannot be obtained, do not
       * manufacture a decision context from an absent bundle.
       */

      if (
        acquisition.bundle === null ||
        acquisition.available !== true
      ) {
        throw new Error(
          "Council autonomous evidence work requires authoritative evidence bundle",
        );
      }

      /*
       * =========================================================
       * STEP 2 — CANONICAL EVIDENCE CONTENT
       *
       * The authoritative evidence content comes directly from
       * the already-acquired bundle.
       *
       * Do NOT retrieve evidence again here.
       * =========================================================
       */

      const evidenceContent =
        acquisition.bundle.content;

      /*
       * Evidence availability means that authoritative evidence
       * actually exists.
       *
       * It is intentionally NOT equivalent to decisionReady.
       *
       * Example:
       *
       *   assessment       = PARTIAL
       *   decisionReady    = false
       *   evidenceAvailable = true
       *
       * This represents real evidence with incomplete Reality
       * state, which is exactly what Daily Work must observe.
       *
       * Therefore evidenceAvailable MUST come from the canonical
       * acquisition result and MUST NOT be derived from
       * assessment or decisionReady.
       */

      const evidenceAvailable =
        acquisition.available === true;

      /*
       * =========================================================
       * STEP 3 — DECISION CONTEXT
       *
       * Pass the already acquired bundle downstream.
       *
       * Reality Assessment / Decision Context MUST reuse this
       * bundle and MUST NOT perform a second evidence acquisition.
       * =========================================================
       */

      const result =
        await this.workingMemory.invoke({
          requester:
            request.requester,

          workId:
            request.workId,

          objective:
            request.objective,

          checkpoint:
            request.checkpoint,

          question:
            request.question,

          evidenceBundle:
            acquisition.bundle,
        });

      const context =
        result.entry.context;

      /*
       * =========================================================
       * STEP 4 — COMPLETE LIFECYCLE
       * =========================================================
       */

      lifecycle = {
        ...lifecycle,

        status:
          "COMPLETED",

        completedAt:
          new Date().toISOString(),
      };

      /*
       * =========================================================
       * STEP 5 — AUTONOMOUS EVIDENCE WORK RESPONSE
       *
       * Important semantic separation:
       *
       * evidenceAvailable
       *   = authoritative evidence exists
       *
       * decisionReady
       *   = Reality state is sufficient for Council decision
       *
       * They MUST NOT be conflated.
       * =========================================================
       */

      return {
        kind:
          "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK",

        workId:
          request.workId,

        objective:
          request.objective,

        checkpoint:
          context.checkpoint,

        assessment:
          context.assessment,

        severity:
          context.severity,

        decisionReady:
          context.decisionReady,

        evidenceAvailable,

        evidenceContent,

        fileEvidenceContent:
          context.fileEvidenceContent,

        remembered:
          result.remembered,

        decisionContext:
          context,

        workingMemoryEntry:
          result.entry,

        summary:
          evidenceAvailable
            ? "Council autonomously acquired authoritative Bí Cảnh evidence, established decision context, and remembered the resulting state."
            : "Council autonomously acquired evidence, but no authoritative evidence content was available.",

        lifecycle,

        createdAt,
      };
    } catch (error) {
      /*
       * =========================================================
       * FAILED LIFECYCLE
       * =========================================================
       */

      lifecycle = {
        ...lifecycle,

        status:
          "FAILED",

        failureReason:
          error instanceof Error
            ? error.message
            : String(error),

        completedAt:
          new Date().toISOString(),
      };

      throw error;
    }
  }
}

