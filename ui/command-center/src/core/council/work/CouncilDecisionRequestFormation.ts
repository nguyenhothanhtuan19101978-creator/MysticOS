import type {
  CouncilDecisionRequest
} from "./CouncilDecisionAuthorizationContract";

import type {
  CouncilDecisionContext
} from "./CouncilDecisionContextContract";

import type {
  CouncilEvidenceAuthorityEvaluation
} from "./CouncilEvidenceAuthorityContract";

import type {
  CouncilDecisionRequestFormationInput,
  CouncilDecisionRequestFormationResult
} from "./CouncilDecisionRequestFormationContract";

export class CouncilDecisionRequestFormation {

  form(
    input: CouncilDecisionRequestFormationInput
  ): CouncilDecisionRequestFormationResult {

    if (!input) {
      throw new Error(
        "Council decision request formation requires explicit input"
      );
    }

    if (!input.requester?.trim()) {
      throw new Error(
        "Council decision request formation requires requester"
      );
    }

    if (!input.question?.trim()) {
      throw new Error(
        "Council decision request formation requires question"
      );
    }

    if (!input.reason?.trim()) {
      throw new Error(
        "Council decision request formation requires reason"
      );
    }

    if (!input.decisionContext) {
      throw new Error(
        "Council decision request formation requires decision context"
      );
    }

    if (!input.evidenceAuthority) {
      throw new Error(
        "Council decision request formation requires evidence authority"
      );
    }

    const request: CouncilDecisionRequest = {
      requester: input.requester,
      question: input.question,
      reason: input.reason
    };

    return {
      request,
      decisionContext: input.decisionContext,
      evidenceAuthority: input.evidenceAuthority
    };
  }
}

export const councilDecisionRequestFormation =
  new CouncilDecisionRequestFormation();