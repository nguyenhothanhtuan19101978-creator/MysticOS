import type {
  CouncilDecisionContext
} from "./CouncilDecisionContextContract";

import type {
  CouncilEvidenceAuthorityEvaluation
} from "../../bicanh/consultation/evidence/CouncilEvidenceAuthorityEvaluatorContract";

export interface CouncilDecisionRequestFormationInput {
  readonly requester: string;
  readonly question: string;
  readonly reason: string;

  readonly decisionContext: CouncilDecisionContext;

  readonly evidenceAuthority: CouncilEvidenceAuthorityEvaluation;
}

export interface CouncilDecisionRequest {
  readonly requester: string;
  readonly question: string;
  readonly reason: string;
}

export interface CouncilDecisionRequestFormationResult {
  readonly request: CouncilDecisionRequest;
  readonly decisionContext: CouncilDecisionContext;
  readonly evidenceAuthority: CouncilEvidenceAuthorityEvaluation;
}
