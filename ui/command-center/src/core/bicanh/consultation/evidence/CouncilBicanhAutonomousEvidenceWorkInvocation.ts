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


    return {

      kind:
        "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK",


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


      createdAt:
        new Date().toISOString(),

    };

  }

}