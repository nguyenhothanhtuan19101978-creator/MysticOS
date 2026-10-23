import type {
  CouncilAuthorizedDecisionHandoff,
  CouncilAuthorizedDecisionHandoffRequest,
} from "./CouncilAuthorizedDecisionHandoffContract";

export class CouncilAuthorizedDecisionHandoffService {

  handoff(
    request: CouncilAuthorizedDecisionHandoffRequest,
  ): CouncilAuthorizedDecisionHandoff {

    if (!request.decisionRequest) {
      throw new Error(
        "Council authorized decision handoff requires an explicit decision request",
      );
    }

    if (!request.decisionContext) {
      throw new Error(
        "Council authorized decision handoff requires a decision context",
      );
    }

    if (!request.evidenceAuthority) {
      throw new Error(
        "Council authorized decision handoff requires evidence authority",
      );
    }

    if (
      request.authorization.state !== "AUTHORIZED"
      || request.authorization.authorized !== true
    ) {
      throw new Error(
        "Council authorized decision handoff requires authorized decision authorization",
      );
    }

    return {
      kind: "COUNCIL_AUTHORIZED_DECISION_HANDOFF",

      decisionRequest:
        request.decisionRequest,

      decisionContext:
        request.decisionContext,

      evidenceAuthority:
        request.evidenceAuthority,

      authorization:
        request.authorization,

      handedOffAt:
        new Date().toISOString(),
    };
  }
}

export const councilAuthorizedDecisionHandoff =
  new CouncilAuthorizedDecisionHandoffService();
