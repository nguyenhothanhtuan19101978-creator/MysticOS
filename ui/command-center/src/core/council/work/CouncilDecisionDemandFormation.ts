import type {
  CouncilDecisionDemand,
  CouncilDecisionDemandFormationInput,
  CouncilDecisionDemandFormationResult,
} from "./CouncilDecisionDemandContract";

export class CouncilDecisionDemandFormation {
  form(
    input: CouncilDecisionDemandFormationInput,
  ): CouncilDecisionDemandFormationResult {
    if (!input) {
      throw new Error(
        "Council decision demand formation requires explicit input",
      );
    }

    if (!input.demandId?.trim()) {
      throw new Error(
        "Council decision demand formation requires demandId",
      );
    }

    if (!input.requester?.trim()) {
      throw new Error(
        "Council decision demand formation requires requester",
      );
    }

    if (!input.question?.trim()) {
      throw new Error(
        "Council decision demand formation requires question",
      );
    }

    if (!input.reason?.trim()) {
      throw new Error(
        "Council decision demand formation requires reason",
      );
    }

    const demand: CouncilDecisionDemand = {
      demandId: input.demandId.trim(),
      requester: input.requester.trim(),
      question: input.question.trim(),
      reason: input.reason.trim(),
    };

    return { demand };
  }
}

export const councilDecisionDemandFormation =
  new CouncilDecisionDemandFormation();
