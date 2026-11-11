import {
  CouncilBicanhAutonomousEvidenceWorkInvocation,
} from "../evidence/CouncilBicanhAutonomousEvidenceWorkInvocation";

import {
  councilDecisionContextAssembler,
} from "../../../council/work/CouncilDecisionContextAssembler";

import {
  councilDailyWorkInterpretation,
} from "./CouncilDailyWorkInterpretation";

import type {
  CouncilDailyWorkRequest,
  CouncilDailyWorkResponse,
} from "./CouncilDailyWorkContract";


export class CouncilDailyWorkInvocation {

  private readonly autonomousEvidenceWork:
    CouncilBicanhAutonomousEvidenceWorkInvocation;


  constructor(
    autonomousEvidenceWork:
      CouncilBicanhAutonomousEvidenceWorkInvocation =
        new CouncilBicanhAutonomousEvidenceWorkInvocation(),
  ) {
    this.autonomousEvidenceWork =
      autonomousEvidenceWork;
  }


  async invoke(
    request:
      CouncilDailyWorkRequest,
  ):
    Promise<CouncilDailyWorkResponse> {

    request.assertExecutionLease?.();

    const capturedAt =
      new Date().toISOString();


    /*
     * =========================================================
     * MCK-BI-CANH-CONSULTATION-016.3
     *
     * STEP 1 — CANONICAL AUTONOMOUS EVIDENCE WORK
     * =========================================================
     *
     * Daily Work owns orchestration only.
     *
     * It MUST NOT:
     *
     *   - acquire evidence directly
     *   - retrieve evidence directly
     *   - create another evidence snapshot
     *   - independently evaluate authority
     *   - reconstruct Decision Context
     *
     * Autonomous Evidence Work is the canonical upstream
     * authority/evidence boundary.
     * =========================================================
     */

    const work =
      await this.autonomousEvidenceWork.invoke({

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

        resource:
          request.resource,

        realityInspection:
          request.realityInspection ?? null,

        securityContext:
          request.securityContext,

        assertExecutionLease:
          request.assertExecutionLease,

      });

    request.assertExecutionLease?.();


    /*
     * =========================================================
     * STEP 2 — CANONICAL DECISION CONTEXT
     * =========================================================
     */

    const context =
      work.decisionContext;

    const councilDecisionContext =
      councilDecisionContextAssembler.assemble({

        evidence:
          context,

        realityInspection:
          request.realityInspection
          ?? null,

      });


    /*
     * =========================================================
     * STEP 3 — CANONICAL AUTHORITY
     * =========================================================
     *
     * Authority MUST come from Autonomous Evidence Work.
     *
     * Do NOT derive authority here from:
     *
     *   evidenceAvailable
     *   decisionReady
     *   assessment
     *   severity
     *
     * Those values describe different semantic dimensions.
     *
     * In particular:
     *
     *   evidenceAvailable !== authority
     *   decisionReady      !== authority
     *
     * This keeps the Daily Work layer observational rather than
     * manufacturing an authority judgment.
     * =========================================================
     */

    const authority =
      work.authority;


    /*
     * =========================================================
     * STEP 4 — CANONICAL EVIDENCE CONTENT
     * =========================================================
     *
     * Evidence is consumed from the already completed upstream
     * Autonomous Evidence Work.
     *
     * There is deliberately NO:
     *
     *   acquire()
     *   retrieve()
     *   provider call
     *   second snapshot
     *
     * in this layer.
     * =========================================================
     */

    const evidenceContent =
      work.evidenceContent;


    const evidenceSnapshot =
      context.dashboardSnapshot;


    const fileEvidenceContent =
      work.fileEvidenceContent
      ?? "";


    const evidenceAvailable =
      work.evidenceAvailable;


    /*
     * =========================================================
     * STEP 5 — REALITY PROJECTION
     * =========================================================
     *
     * Reality is a projection of the canonical Decision Context
     * plus the canonical evidence availability signal.
     *
     * Do not infer evidence availability from assessment.
     * =========================================================
     */

    const reality = {

      assessment:
        context.assessment,

      severity:
        context.severity,

      decisionReady:
        councilDecisionContext.decisionReady,

      evidenceAvailable,

      inspection:
        councilDecisionContext.realityInspection,

    };


    /*
     * =========================================================
     * STEP 6 — DETERMINISTIC DAILY WORK INTERPRETATION
     * =========================================================
     *
     * Interpretation receives only already-established state.
     *
     * It MUST NOT:
     *
     *   - acquire evidence
     *   - retrieve evidence
     *   - create snapshots
     *   - create Council decisions
     *
     * Its responsibility is to derive grounded:
     *
     *   changes
     *   decisions
     *   risks
     *   nextWork
     * =========================================================
     */

    const interpretation =
      councilDailyWorkInterpretation.interpret({

        context,

        reality,

        authority,

        decisionContext:
          councilDecisionContext,

      });


    /*
     * =========================================================
     * STEP 7 — CANONICAL DAILY WORK RESPONSE
     * =========================================================
     */

    return {

      kind:
        "COUNCIL_DAILY_WORK",

      workId:
        request.workId,

      objective:
        request.objective,

      checkpoint:
        context.checkpoint,

      capturedAt,

      authority,

      decisionContext:
        councilDecisionContext,

      reality,

      changes:
        interpretation.changes,

      decisions:
        interpretation.decisions,

      risks:
        interpretation.risks,

      nextWork:
        interpretation.nextWork,

      evidenceContent,

      evidenceSnapshot,

      fileEvidenceContent,

      evidenceAvailable,

    };

  }

}
