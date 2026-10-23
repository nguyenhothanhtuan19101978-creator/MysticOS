import type {
  CouncilAuthorizedDecisionHandoff,
} from "../work/CouncilAuthorizedDecisionHandoffContract";

import type {
  CouncilDecisionOutcome,
} from "./CouncilDecisionOutcomeContract";


export interface CouncilDecisionProductionRequest {

  readonly handoff:
    CouncilAuthorizedDecisionHandoff;

  /**
   * The explicit decision produced by the Council
   * at the decision boundary.
   *
   * This value must not be inferred from
   * decisionReady, authorization, or evidence state.
   */
  readonly answer:
    string;

}


export interface CouncilDecisionProducer {

  produce(
    request:
      CouncilDecisionProductionRequest,
  ):
    CouncilDecisionOutcome;

}
