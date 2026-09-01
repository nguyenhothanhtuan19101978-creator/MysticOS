import {
  CouncilBicanhAutonomousEvidenceWorkInvocation,
} from "../evidence/CouncilBicanhAutonomousEvidenceWorkInvocation";



import {
  councilDailyWorkInterpretation,
} from "./CouncilDailyWorkInterpretation";


import type {
  CouncilDailyWorkRequest,
  CouncilDailyWorkResponse,
} from "./CouncilDailyWorkContract";


export class CouncilDailyWorkInvocation {


  private readonly autonomousEvidenceWork =
    new CouncilBicanhAutonomousEvidenceWorkInvocation();


  async invoke(
    request:
      CouncilDailyWorkRequest,
  ):
    Promise<CouncilDailyWorkResponse> {


    const capturedAt =
      new Date().toISOString();


    /*
     * =========================================================
     * STEP 1 — CANONICAL AUTONOMOUS EVIDENCE WORK
     * =========================================================
     *
     * Daily Work does not create another evidence pipeline.
     *
     * Council asks Autonomous Evidence Work to:
     *
     *   evidence acquisition
     *        ↓
     *   authority evaluation
     *        ↓
     *   reality assessment
     *        ↓
     *   decision context
     *        ↓
     *   working memory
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

      });


    const context =
      work.decisionContext;


    /*
     * =========================================================
     * STEP 2 — CANONICAL AUTHORITY
     * =========================================================
     *
     * Runtime Autonomous Evidence Work now provides authority.
     *
     * For legacy response implementations where authority is not
     * populated, evaluate from the canonical bundle is impossible
     * here because Daily Work intentionally does not retrieve or
     * reacquire evidence.
     *
     * Therefore the runtime response should normally always carry
     * authority.
     *
     * The fallback below preserves type-safe compatibility with
     * legacy work responses.
     * =========================================================
     */

    const authority =
      work.authority
      ??
      (
        work.evidenceAvailable
          ? {
              state:
                "AUTHORITATIVE" as const,

              authoritative:
                true,

              complete:
                work.decisionReady,

              available:
                true,

              reasons:
                [
                  "COUNCIL_AUTONOMOUS_EVIDENCE_WORK_LEGACY_AUTHORITY_FALLBACK",
                ],

            }
          : {
              state:
                "UNAVAILABLE" as const,

              authoritative:
                false,

              complete:
                false,

              available:
                false,

              reasons:
                [
                  "BICANH_EVIDENCE_UNAVAILABLE",
                ],

            }
      );


    /*
     * =========================================================
     * STEP 3 — CANONICAL EVIDENCE
     * =========================================================
     *
     * Daily Work consumes the evidence already produced by
     * Autonomous Evidence Work.
     *
     * No second acquisition.
     * No second retrieval.
     * No new snapshot.
     * =========================================================
     */

    const evidenceContent =
      work.evidenceContent;


    const evidenceSnapshot =
      context.dashboardSnapshot;


    const fileEvidenceContent =
      work.fileEvidenceContent
      ??
      "";


    const evidenceAvailable =
      work.evidenceAvailable;


    /*
     * =========================================================
     * STEP 4 — REALITY PROJECTION
     * =========================================================
     */

    const reality = {

      assessment:
        context.assessment,

      severity:
        context.severity,

      decisionReady:
        context.decisionReady,

      evidenceAvailable,

    };


    /*
     * =========================================================
     * STEP 5 — DAILY WORK INTERPRETATION
     * =========================================================
     *
     * Interpretation is now a separate deterministic layer.
     *
     * It consumes:
     *
     *   authority
     *   decision context
     *   reality
     *
     * It does NOT retrieve evidence.
     * =========================================================
     */

    const interpretation =
      councilDailyWorkInterpretation.interpret({

        context,

        reality,

        authority,

      });


    /*
     * =========================================================
     * STEP 6 — DAILY WORK RESULT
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