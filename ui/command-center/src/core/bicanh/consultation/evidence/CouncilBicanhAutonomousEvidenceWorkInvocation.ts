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
       * Council MUST determine whether evidence is needed
       * before establishing decision context.
       *
       * Missing authoritative evidence state is intentionally
       * treated as unavailable by the acquisition layer.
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
       * If Council could not obtain authoritative evidence,
       * do not manufacture a decision context from an absent
       * evidence substrate.
       */
      if (
        acquisition.bundle === null
        ||
        acquisition.available !== true
      ) {

        throw new Error(
          "Council autonomous evidence work requires authoritative evidence bundle",
        );

      }


      /*
       * =========================================================
       * STEP 2 — DECISION CONTEXT
       *
       * Pass the already acquired bundle downstream.
       *
       * Reality Assessment MUST reuse this bundle and therefore
       * MUST NOT call GET_EVIDENCE_BUNDLE a second time.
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


      const evidenceAvailable =
        acquisition.available === true
        &&
        context.assessment === "OBSERVED"
        &&
        context.decisionReady === true;


      lifecycle = {

        ...lifecycle,

        status:
          "COMPLETED",

        completedAt:
          new Date().toISOString(),

      };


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
            ? "Council autonomously acquired authoritative Bí C?nh evidence, established decision context, and remembered the resulting state."
            : "Council autonomously acquired evidence, but the resulting evidence state is not decision-ready.",

        lifecycle,

        createdAt,

      };

    } catch (error) {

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
