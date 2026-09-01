import {
  CouncilBicanhAutonomousEvidenceWorkInvocation,
} from "../evidence/CouncilBicanhAutonomousEvidenceWorkInvocation";

import type {
  CouncilDailyWorkRequest,
  CouncilDailyWorkResponse,
} from "./CouncilDailyWorkContract";

export class CouncilDailyWorkInvocation {
  private readonly autonomousEvidenceWork =
    new CouncilBicanhAutonomousEvidenceWorkInvocation();

  async invoke(
    request: CouncilDailyWorkRequest,
  ): Promise<CouncilDailyWorkResponse> {
    const capturedAt = new Date().toISOString();

    /*
     * =========================================================
     * STEP 1 — CANONICAL AUTONOMOUS EVIDENCE WORK
     *
     * Daily Work does not create another evidence pipeline.
     *
     * Council asks Autonomous Evidence Work to:
     *
     *   evidence acquisition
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
        requester: request.requester,
        workId: request.workId,
        objective: request.objective,
        checkpoint: request.checkpoint,
        question: request.question,
        resource: request.resource,
      });

    const context = work.decisionContext;

    /*
     * =========================================================
     * STEP 2 — CONSUME CANONICAL EVIDENCE
     *
     * Daily Work MUST NOT retrieve evidence again.
     * =========================================================
     */

    const evidenceContent = work.evidenceContent;

    const evidenceSnapshot = context.dashboardSnapshot;

    const fileEvidenceContent =
      work.fileEvidenceContent ?? "";

    const evidenceAvailable = work.evidenceAvailable;

    /*
     * =========================================================
     * STEP 3 — DAILY WORK RESULT
     *
     * 016.1 reports the authoritative observed substrate.
     * Interpretation of changes / decisions / next actions
     * remains intentionally empty at this checkpoint.
     * =========================================================
     */

    return {
      kind: "COUNCIL_DAILY_WORK",

      workId: request.workId,

      objective: request.objective,

      checkpoint: context.checkpoint,

      capturedAt,

      reality: {
        assessment: context.assessment,

        severity: context.severity,

        decisionReady: context.decisionReady,

        evidenceAvailable,
      },

      changes: {
        items: [],
      },

      decisions: {
        items: [],
      },

      risks:
        context.severity === "INFO"
          ? {
              items: [],
            }
          : {
              items: [
                `Evidence assessment severity: ${context.severity}`,
              ],
            },

      nextWork: [],

      evidenceContent,

      evidenceSnapshot,

      fileEvidenceContent,

      evidenceAvailable,
    };
  }
}