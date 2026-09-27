import type {
  CouncilAuthorizedDecisionHandoff,
} from "../work/CouncilAuthorizedDecisionHandoffContract";

import type {
  CouncilDecisionActor,
  CouncilDecisionAnswer,
} from "./CouncilDecisionActorContract";

import type {
  CouncilDecisionAnswerProvider,
} from "./CouncilDecisionAnswerProviderContract";

export class CouncilDecisionActor
  implements CouncilDecisionActor
{
  private readonly answerProvider:
    CouncilDecisionAnswerProvider;

  constructor(
    answerProvider:
      CouncilDecisionAnswerProvider,
  ) {
    this.answerProvider =
      answerProvider;
  }

  decide(
    handoff:
      CouncilAuthorizedDecisionHandoff,
  ): CouncilDecisionAnswer {

    if (!handoff) {
      throw new Error(
        "CouncilDecisionActor requires authorized handoff",
      );
    }

    if (
      handoff.authorization.state !== "AUTHORIZED" ||
      handoff.authorization.authorized !== true
    ) {
      throw new Error(
        "CouncilDecisionActor requires AUTHORIZED handoff",
      );
    }

    if (
      !handoff.decisionRequest.requester?.trim()
    ) {
      throw new Error(
        "CouncilDecisionActor requires requester",
      );
    }

    if (
      !handoff.decisionRequest.question?.trim()
    ) {
      throw new Error(
        "CouncilDecisionActor requires question",
      );
    }

    const answer =
      this.answerProvider.answer(
        handoff,
      );

    if (!answer?.trim()) {
      throw new Error(
        "CouncilDecisionActor requires explicit Council answer",
      );
    }

    return {
      answer:
        answer.trim(),
    };
  }
}