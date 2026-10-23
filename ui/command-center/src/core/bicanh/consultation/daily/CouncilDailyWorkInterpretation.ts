import type {
  CouncilDailyWorkInterpretationRequest,
  CouncilDailyWorkInterpretationResponse,
} from "./CouncilDailyWorkInterpretationContract";

import type {
  CouncilEvidenceAuthorityEvaluation,
} from "../evidence/CouncilEvidenceAuthorityEvaluatorContract";


/**
 * MCK-BI-CANH-CONSULTATION-016.2
 *
 * Council Daily Work Interpretation
 *
 * Canonical flow:
 *
 *   Evidence Acquisition
 *          ↓
 *   Reality Assessment
 *          ↓
 *   Decision Context
 *          ↓
 *   Authority Evaluation
 *          ↓
 *   Daily Work Interpretation
 *
 * This class only interprets authoritative state already
 * established upstream.
 *
 * It MUST NOT:
 *
 *   - acquire evidence
 *   - retrieve evidence
 *   - create another snapshot
 *   - redefine Reality Assessment
 *   - fabricate Council decisions
 *   - silently promote evidence into authority
 *
 * `authority` is optional in the request contract for backward
 * compatibility with the original 016.2 callers/tests.
 */
export class CouncilDailyWorkInterpretation {

  interpret(
    request:
      CouncilDailyWorkInterpretationRequest,
  ):
    CouncilDailyWorkInterpretationResponse {

    const {
      context,
      reality,
    } = request;

    /*
     * Authority is supplied by the newer production pipeline.
     *
     * Older 016.2 callers do not provide it.
     *
     * Never dereference request.authority directly.
     */
    const authority:
      CouncilEvidenceAuthorityEvaluation | undefined =
        request.authority;

    const changes:
      string[] = [];

    const decisions:
      string[] = [];

    const risks:
      string[] = [];

    const nextWork:
      CouncilDailyWorkInterpretationResponse["nextWork"] = [];


    /*
     * =========================================================
     * 1. EVIDENCE / REALITY UNAVAILABLE
     * =========================================================
     *
     * No grounded interpretation can be produced.
     *
     * Daily Work requests acquisition of authoritative evidence.
     *
     * No Council decision is created.
     * =========================================================
     */

    if (
      !reality.evidenceAvailable
      ||
      reality.assessment === "UNAVAILABLE"
    ) {

      risks.push(
        "Authoritative Reality evidence is unavailable for Daily Work interpretation.",
      );

      nextWork.push({

        id:
          `${context.checkpoint}:ACQUIRE-EVIDENCE`,

        title:
          "Acquire authoritative evidence",

        reason:
          "Daily Work cannot establish a grounded interpretation without authoritative evidence.",

        priority:
          "CRITICAL",

        evidenceBasis: [

          `checkpoint:${context.checkpoint}`,

          `assessment:${context.assessment}`,

          `severity:${context.severity}`,

          `decisionReady:${context.decisionReady}`,

          `evidenceAvailable:${reality.evidenceAvailable}`,

          ...(authority
            ? [
                `authority:${authority.state}`,
              ]
            : []),

        ],

        decisionRequired:
          false,

      });

      return {

        changes: {
          items:
            changes,
        },

        decisions: {
          items:
            decisions,
        },

        risks: {
          items:
            risks,
        },

        nextWork,

      };
    }


    /*
     * =========================================================
     * 2. AUTHORITY EXISTS BUT DOES NOT ESTABLISH AUTHORITY
     * =========================================================
     *
     * This branch only applies when the new authority evaluation
     * is actually supplied.
     *
     * Legacy 016.2 callers skip this branch.
     *
     * Authority failure NEVER becomes a Council decision.
     * =========================================================
     */

    if (
      authority !== undefined
      &&
      (
        authority.authoritative !== true
        ||
        authority.complete !== true
        ||
        authority.available !== true
      )
    ) {

      risks.push(
        "Evidence exists, but the evidence authority evaluation does not establish authoritative evidence.",
      );

      /*
       * If Reality is already PARTIAL, the canonical PARTIAL
       * recovery item below remains the single next-work item.
       *
       * Do not create a duplicate authority item.
       */
      if (
        reality.assessment !== "PARTIAL"
      ) {

        nextWork.push({

          id:
            `${context.checkpoint}:VERIFY-EVIDENCE-AUTHORITY`,

          title:
            "Verify evidence authority",

          reason:
            "Council cannot promote evidence into authoritative decision substrate while authority remains unresolved.",

          priority:
            reality.severity === "CRITICAL"
              ? "CRITICAL"
              : "HIGH",

          evidenceBasis: [

            `checkpoint:${context.checkpoint}`,

            `assessment:${context.assessment}`,

            `severity:${context.severity}`,

            `decisionReady:${context.decisionReady}`,

            `evidenceAvailable:${reality.evidenceAvailable}`,

            `authority:${authority.state}`,

          ],

          decisionRequired:
            false,

        });

      }

    }


    /*
     * =========================================================
     * 3. PARTIAL REALITY
     * =========================================================
     *
     * Evidence exists.
     *
     * Reality is incomplete.
     *
     * Produce exactly ONE canonical next-work item.
     *
     * Diagnostics are included here because they are the
     * evidence basis for WHY Council must inspect Reality.
     *
     * No decision is manufactured.
     * =========================================================
     */

    if (
      reality.evidenceAvailable
      &&
      reality.assessment === "PARTIAL"
      &&
      reality.inspection?.status !== "PASS"
    ) {

      risks.push(
        "Authoritative evidence exists, but Reality state is incomplete.",
      );

      /*
       * IMPORTANT:
       *
       * This is intentionally the only nextWork item produced
       * for the legacy 016.2 PARTIAL scenario.
       */
      nextWork.push({

        id:
          `${context.checkpoint}:INSPECT-REALITY`,

        title:
          "Inspect incomplete Reality state",

        reason:
          "Evidence is available, but the canonical Reality assessment is PARTIAL.",

        priority:
          reality.severity === "CRITICAL"
            ? "CRITICAL"
            : reality.severity === "WARNING"
              ? "HIGH"
              : "MEDIUM",

        evidenceBasis: [

          `checkpoint:${context.checkpoint}`,

          `assessment:${context.assessment}`,

          `severity:${context.severity}`,

          `decisionReady:${context.decisionReady}`,

          `evidenceAvailable:${reality.evidenceAvailable}`,

          `runtimeRendering:${context.realityDiagnostics.runtimeRendering}`,

          `runtimeOnline:${context.realityDiagnostics.runtimeOnline}`,

          `runtimeHealthErrors:${JSON.stringify(
            context.realityDiagnostics.runtimeHealthErrors,
          )}`,

          `runtimeHealthWarnings:${JSON.stringify(
            context.realityDiagnostics.runtimeHealthWarnings,
          )}`,

          ...(authority
            ? [
                `authority:${authority.state}`,
              ]
            : []),

        ],

        decisionRequired:
          false,

      });

    }


    /*
     * =========================================================
     * 4. DECISION CONTEXT NOT READY
     * =========================================================
     *
     * Evidence exists but decision context is not ready.
     *
     * Do not duplicate PARTIAL handling.
     * =========================================================
     */

    if (
      reality.evidenceAvailable
      &&
      !reality.decisionReady
      &&
      reality.assessment !== "UNAVAILABLE"
      &&
      (
        reality.assessment !== "PARTIAL"
        ||
        reality.inspection?.status === "PASS"
      )
    ) {

      risks.push(
        "Evidence exists but decision context is not ready.",
      );

      nextWork.push({

        id:
          `${context.checkpoint}:COMPLETE-DECISION-CONTEXT`,

        title:
          "Complete decision context",

        reason:
          "Authoritative evidence exists, but the canonical decision context is not ready for Council decision.",

        priority:
          reality.severity === "CRITICAL"
            ? "CRITICAL"
            : reality.severity === "WARNING"
              ? "HIGH"
              : "MEDIUM",

        evidenceBasis: [

          `checkpoint:${context.checkpoint}`,

          `assessment:${context.assessment}`,

          `severity:${context.severity}`,

          `decisionReady:${context.decisionReady}`,

          `evidenceAvailable:${reality.evidenceAvailable}`,

          ...(authority
            ? [
                `authority:${authority.state}`,
              ]
            : []),

        ],

        decisionRequired:
          false,

      });

    }


    /*
     * =========================================================
     * 5. OBSERVED + DECISION READY
     * =========================================================
     *
     * Reality being observed does NOT constitute a Council
     * decision.
     *
     * Therefore:
     *
     *   decisions = []
     *   nextWork  = []
     *
     * unless another explicit condition requires work.
     * =========================================================
     */

    if (
      reality.assessment === "OBSERVED"
      &&
      reality.decisionReady
    ) {

      /*
       * Intentionally empty.
       *
       * An explicit Council Decision layer must receive an
       * explicit decision request before recording a decision.
       */

    }


    /*
     * =========================================================
     * 6. FINAL RESPONSE
     * =========================================================
     */

    return {

      changes: {

        items:
          changes,

      },

      decisions: {

        items:
          decisions,

      },

      risks: {

        items:
          risks,

      },

      nextWork,

    };
  }
}


/**
 * Canonical singleton used by CouncilDailyWorkInvocation.
 *
 * This keeps the invocation layer from constructing a second
 * interpretation implementation.
 */
export const councilDailyWorkInterpretation =
  new CouncilDailyWorkInterpretation();


