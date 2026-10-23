import type {
  CouncilAuthorizedDecisionHandoff,
} from "./CouncilAuthorizedDecisionHandoffContract";

export interface CouncilDecisionHandoffConsumption {
  readonly kind:
    "COUNCIL_DECISION_HANDOFF_CONSUMPTION";

  readonly handoff:
    CouncilAuthorizedDecisionHandoff;

  readonly consumedAt:
    string;
}

export interface CouncilDecisionHandoffConsumer {
  consume(
    handoff: CouncilAuthorizedDecisionHandoff,
  ): CouncilDecisionHandoffConsumption;
}