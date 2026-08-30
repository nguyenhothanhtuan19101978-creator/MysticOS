import {
  CouncilBicanhEvidenceFindingInvocation,
} from "./CouncilBicanhEvidenceFindingInvocation";


import {
  CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation,
} from "./CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation";


import type {
  CouncilBicanhAutonomousEvidenceWorkRequest,
  CouncilBicanhAutonomousEvidenceWorkResponse,
} from "./CouncilBicanhAutonomousEvidenceWorkContract";


export class CouncilBicanhAutonomousEvidenceWorkInvocation {

  private readonly findingInvocation =
    new CouncilBicanhEvidenceFindingInvocation();


  private readonly workingMemory =
    new CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation();


  async invoke(
    request:
      CouncilBicanhAutonomousEvidenceWorkRequest,
  ):
    Promise<CouncilBicanhAutonomousEvidenceWorkResponse> {


    /*
     * ============================================================
     * STEP 1 — LIVE EVIDENCE FINDING
     *
     * Autonomous Council does not assume Reality state.
     * It first asks Bí Cảnh to produce an evidence finding.
     * ============================================================
     */

    const finding =
      await this.findingInvocation.invoke({

        requester:
          request.requester,

        checkpoint:
          request.checkpoint,

        resource:
          request.resource,

      });


    /*
     * ============================================================
     * STEP 2 — DECISION CONTEXT + WORKING MEMORY
     *
     * The existing Decision Context invocation remains the
     * controlled path for creating the Council decision context
     * and remembering it.
     * ============================================================
     */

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


    /*
     * ============================================================
     * STEP 3 — AUTONOMOUS EVIDENCE DECISION
     *
     * Decision readiness must agree with the observed evidence
     * finding and the resulting decision context.
     * ============================================================
     */

    const evidenceAvailable =
      finding.assessment === "OBSERVED" &&
      finding.evidenceAvailable === true &&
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
        context.decisionReady &&
        finding.assessment === "OBSERVED",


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