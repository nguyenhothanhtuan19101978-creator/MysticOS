import type {
  CouncilDecisionRequest,
  CouncilDecisionAuthorizationResult,
} from "./CouncilDecisionAuthorizationContract";

import type {
  CouncilDecisionContext,
} from "./CouncilDecisionContextContract";

import type {
  CouncilEvidenceAuthorityEvaluation,
} from "../../bicanh/consultation/evidence/CouncilEvidenceAuthorityEvaluatorContract";

export interface CouncilAuthorizedDecisionHandoffRequest {
  readonly decisionRequest: CouncilDecisionRequest;
  readonly decisionContext: CouncilDecisionContext;
  readonly evidenceAuthority: CouncilEvidenceAuthorityEvaluation;
  readonly authorization: CouncilDecisionAuthorizationResult;
}

export interface CouncilAuthorizedDecisionHandoff {
  readonly kind: "COUNCIL_AUTHORIZED_DECISION_HANDOFF";
  readonly decisionRequest: CouncilDecisionRequest;
  readonly decisionContext: CouncilDecisionContext;
  readonly evidenceAuthority: CouncilEvidenceAuthorityEvaluation;
  readonly authorization: CouncilDecisionAuthorizationResult;
  readonly handedOffAt: string;
}
