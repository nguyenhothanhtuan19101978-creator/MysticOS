import type {
  CouncilAuthorizedDecisionHandoff,
} from "./CouncilAuthorizedDecisionHandoffContract";

import type {
  CouncilDecisionHandoffConsumption,
  CouncilDecisionHandoffConsumer as CouncilDecisionHandoffConsumerContract,
} from "./CouncilDecisionHandoffConsumerContract";

export class CouncilDecisionHandoffConsumer
  implements CouncilDecisionHandoffConsumerContract
{
  consume(
    handoff: CouncilAuthorizedDecisionHandoff,
  ): CouncilDecisionHandoffConsumption {

    if (!handoff) {
      throw new Error(
        "Council decision handoff consumer requires handoff",
      );
    }

    if (
      handoff.authorization.state !==
        "AUTHORIZED" ||
      handoff.authorization.authorized !==
        true
    ) {
      throw new Error(
        "Council decision handoff consumer requires authorized handoff",
      );
    }

    return {
      kind:
        "COUNCIL_DECISION_HANDOFF_CONSUMPTION",

      handoff,

      consumedAt:
        new Date().toISOString(),
    };
  }
}

export const councilDecisionHandoffConsumer =
  new CouncilDecisionHandoffConsumer();