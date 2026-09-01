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


export interface CouncilDailyWorkInterpretationRequest {

  readonly context:
    CouncilBicanhEvidenceDecisionContext;

  readonly reality:
    CouncilDailyWorkReality;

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
