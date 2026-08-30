import {
  CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation,
} from "./CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation";


import {
  CouncilDecisionContextWorkingMemoryRuntime,
} from "../memory/CouncilDecisionContextWorkingMemoryRuntime";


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

      const result =
        await this.workingMemory.invoke({

          requester:
            request.requester,

          checkpoint:
            request.checkpoint,

          question:
            request.question,

        });


      const context =
        result.entry.context;


      const evidenceAvailable =
        context.assessment === "OBSERVED" &&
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

        remembered:
          result.remembered,

        decisionContext:
          context,

        workingMemoryEntry:
          result.entry,

        summary:
          evidenceAvailable
            ? "Council autonomously retrieved live Bí Cảnh evidence, established decision context, and remembered the resulting state."
            : "Council autonomously retrieved Bí Cảnh evidence, but the resulting evidence state is not decision-ready.",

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