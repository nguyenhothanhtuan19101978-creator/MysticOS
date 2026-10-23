import type {
  SecurityContext,
} from "../../security/context/SecurityContextTypes";

import type {
  CouncilDecisionDemand,
} from "./CouncilDecisionDemandContract";

import type {
  CouncilBicanhAutonomousEvidenceWorkResponse,
} from "../../bicanh/consultation/evidence/CouncilBicanhAutonomousEvidenceWorkContract";

import type {
  CouncilDecisionAuthorizationResult,
} from "./CouncilDecisionAuthorizationContract";

import type {
  CouncilAuthorizedDecisionHandoff,
} from "./CouncilAuthorizedDecisionHandoffContract";

import {
  councilDecisionDemandRequestFormation,
} from "./CouncilDecisionDemandRequestFormation";

import {
  councilAuthorizedDecisionInvocation,
} from "./CouncilAuthorizedDecisionInvocation";

export interface CouncilDecisionDemandAuthorizationInvocationRequest {
  readonly demand: CouncilDecisionDemand;

  readonly evidenceWork:
    CouncilBicanhAutonomousEvidenceWorkResponse;

  readonly securityContext:
    SecurityContext;
}

export interface CouncilDecisionDemandAuthorizationInvocationResponse {
  readonly authorization:
    CouncilDecisionAuthorizationResult;

  readonly handoff:
    CouncilAuthorizedDecisionHandoff | null;
}

export class CouncilDecisionDemandAuthorizationInvocation {

  invoke(
    request:
      CouncilDecisionDemandAuthorizationInvocationRequest,
  ):
    CouncilDecisionDemandAuthorizationInvocationResponse {

    if (!request) {
      throw new Error(
        "Council decision demand authorization invocation requires request",
      );
    }

    const formed =
      councilDecisionDemandRequestFormation.form({
        demand:
          request.demand,

        evidenceWork:
          request.evidenceWork,
      });

    return councilAuthorizedDecisionInvocation.invoke({
      decisionRequest:
        formed.request,

      decisionContext:
        formed.decisionContext,

      evidenceAuthority:
        formed.evidenceAuthority,

      securityContext:
        request.securityContext,
    });
  }
}

export const councilDecisionDemandAuthorizationInvocation =
  new CouncilDecisionDemandAuthorizationInvocation();
