import type {
  CouncilDecisionDemand,
  CouncilDecisionDemandFormationInput,
} from "./CouncilDecisionDemandContract";

import {
  councilDecisionDemandFormation,
} from "./CouncilDecisionDemandFormation";

export interface CouncilDecisionDemandPublisher {
  publish(demand: CouncilDecisionDemand): void;
}

export class CouncilDecisionDemandProducer {
  constructor(
    private readonly publisher: CouncilDecisionDemandPublisher,
  ) {}

  produce(
    input: CouncilDecisionDemandFormationInput,
  ): CouncilDecisionDemand {
    const result =
      councilDecisionDemandFormation.form(input);

    this.publisher.publish(result.demand);

    return result.demand;
  }
}
