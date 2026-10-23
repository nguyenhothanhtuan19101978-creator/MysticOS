import type {
  CouncilAuthorizedDecisionHandoff,
} from "../work/CouncilAuthorizedDecisionHandoffContract";

export interface CouncilDecisionAnswerProvider {
  answer(
    handoff: CouncilAuthorizedDecisionHandoff,
  ): string;
}