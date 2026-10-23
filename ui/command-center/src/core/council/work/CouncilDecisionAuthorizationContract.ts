import type {
  SecurityContext,
} from "../../security/context/SecurityContextTypes";

import type {
  CouncilDecisionContext,
} from "./CouncilDecisionContextContract";

import type {
  CouncilEvidenceAuthorityEvaluation,
} from "../../bicanh/consultation/evidence/CouncilEvidenceAuthorityEvaluatorContract";


export interface CouncilDecisionRequest {

  readonly requester:
    string;

  readonly question:
    string;

  readonly reason:
    string;
}


export type CouncilDecisionAuthorizationState =
  | "AUTHORIZED"
  | "BLOCKED";


export interface CouncilDecisionAuthorizationRequest {

  readonly decisionRequest:
    CouncilDecisionRequest;

  readonly decisionContext:
    CouncilDecisionContext;

  readonly evidenceAuthority:
    CouncilEvidenceAuthorityEvaluation;

  readonly securityContext:
    SecurityContext;
}


export interface CouncilDecisionAuthorizationResult {

  readonly state:
    CouncilDecisionAuthorizationState;

  readonly authorized:
    boolean;

  readonly reason:
    string;
}
