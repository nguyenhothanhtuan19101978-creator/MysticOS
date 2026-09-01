import type {
  CouncilDailyWorkReality,
  CouncilDailyWorkChanges,
  CouncilDailyWorkDecisions,
  CouncilDailyWorkRisks,
  CouncilDailyWorkNextItem,
} from "./CouncilDailyWorkContract";

import type {
  CouncilDailyWorkInterpretationRequest,
  CouncilDailyWorkInterpretationResponse,
} from "./CouncilDailyWorkInterpretationContract";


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


    const changes:
      string[] = [];

    const decisions:
      string[] = [];

    const risks:
      string[] = [];

    const nextWork:
      CouncilDailyWorkNextItem[] = [];


    /*
     * =========================================================
     * MCK-BI-CANH-CONSULTATION-016.2
     *
     * DAILY WORK INTERPRETATION
     *
     * This layer consumes the canonical Decision Context.
     *
     * It MUST NOT:
     *
     *   - acquire evidence
     *   - retrieve evidence
     *   - create another snapshot
     *   - redefine Reality Assessment
     *   - fabricate Council decisions
     *
     * Interpretation is derived only from authoritative
     * Reality state already established upstream.
     * =========================================================
     */


    /*
     * =========================================================
     * PARTIAL REALITY
     * =========================================================
     */

    if (
      reality.evidenceAvailable
      &&
      reality.assessment === "PARTIAL"
    ) {

      risks.push(
        "Authoritative evidence exists, but Reality state is incomplete.",
      );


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

        ],

        decisionRequired:
          false,

      });

    }


    /*
     * =========================================================
     * UNAVAILABLE REALITY
     * =========================================================
     */

    if (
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

          `evidenceAvailable:${reality.evidenceAvailable}`,

        ],

        decisionRequired:
          false,

      });

    }


    /*
     * =========================================================
     * OBSERVED / DECISION READY
     * =========================================================
     *
     * Do not manufacture a Council decision.
     *
     * A later decision layer must receive an explicit decision
     * request before a decision is recorded.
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
       * The current evidence establishes Reality, but does not
       * itself constitute a Council decision.
       */

    }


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
