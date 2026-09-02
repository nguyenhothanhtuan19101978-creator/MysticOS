import type {
  CouncilDailyWorkReality,
  CouncilDailyWorkChanges,
  CouncilDailyWorkDecisions,
  CouncilDailyWorkRisks,
  CouncilDailyWorkNextItem,
} from "./CouncilDailyWorkContract";

import type {
  CouncilBicanhEvidenceDecisionContext,
} from "../evidence/CouncilBicanhEvidenceDecisionContextContract";

import type {
  CouncilEvidenceAuthorityEvaluation,
} from "../evidence/CouncilEvidenceAuthorityEvaluatorContract";
import type {
  CouncilDecisionContext,
} from "../../../council/work/CouncilDecisionContextContract";

export interface CouncilDailyWorkInterpretationRequest {

  readonly context:
    CouncilBicanhEvidenceDecisionContext;

  readonly reality:
    CouncilDailyWorkReality;

  /**
   * Authority is optional for backward compatibility with the
   * original 016.2 interpretation contract.
   *
   * New production callers SHOULD provide the authoritative
   * CouncilEvidenceAuthorityEvaluation.
   *
   * Legacy tests / callers that only provide:
   *
   *   context + reality
   *
   * remain valid.
   */
  readonly authority?:
    CouncilEvidenceAuthorityEvaluation;
    /**
 * Unified Council Decision Context.
 *
 * Phase 2B:
 *
 *   canonical Evidence Decision Context
 *                 +
 *   RealityInspectionReport
 *                 ↓
 *   CouncilDecisionContext
 *
 * This is supplied only after Reality Inspection has
 * actually produced a report through the Consultation
 * Channel.
 */
readonly decisionContext?:
  CouncilDecisionContext;
}


export interface CouncilDailyWorkInterpretationResponse {

  readonly changes:
    CouncilDailyWorkChanges;

  readonly decisions:
    CouncilDailyWorkDecisions;

  readonly risks:
    CouncilDailyWorkRisks;

  readonly nextWork:
    CouncilDailyWorkNextItem[];

}