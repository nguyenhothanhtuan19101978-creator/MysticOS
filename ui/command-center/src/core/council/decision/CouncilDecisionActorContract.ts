import type {
  CouncilAuthorizedDecisionHandoff,
} from "../work/CouncilAuthorizedDecisionHandoffContract";

export interface CouncilDecisionAnswer {
  readonly answer: string;
}

export interface CouncilDecisionActor {
  decide(
    handoff: CouncilAuthorizedDecisionHandoff,
  ): CouncilDecisionAnswer;
}