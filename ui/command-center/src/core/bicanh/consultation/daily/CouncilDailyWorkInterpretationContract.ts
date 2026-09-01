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