import type {
  CouncilDecisionAuthorizationRequest,
  CouncilDecisionAuthorizationResult,
} from "./CouncilDecisionAuthorizationContract";

import type {
  CouncilAuthorizedDecisionHandoff,
} from "./CouncilAuthorizedDecisionHandoffContract";

import {
  councilDecisionAuthorization,
} from "./CouncilDecisionAuthorization";

import {
  councilAuthorizedDecisionHandoff,
} from "./CouncilAuthorizedDecisionHandoff";


export interface CouncilAuthorizedDecisionInvocationRequest
  extends CouncilDecisionAuthorizationRequest {}


export interface CouncilAuthorizedDecisionInvocationResponse {

  readonly authorization:
    CouncilDecisionAuthorizationResult;

  readonly handoff:
    CouncilAuthorizedDecisionHandoff
    | null;

}


export class CouncilAuthorizedDecisionInvocation {


  invoke(
    request:
      CouncilAuthorizedDecisionInvocationRequest
  ):
    CouncilAuthorizedDecisionInvocationResponse {


    const authorization =
      councilDecisionAuthorization.authorize(
        request
      );


    if (
      authorization.state !== "AUTHORIZED" ||
      authorization.authorized !== true
    ) {

      return {

        authorization,

        handoff:
          null,

      };

    }


    const handoff =
      councilAuthorizedDecisionHandoff.handoff({

        decisionRequest:
          request.decisionRequest,

        decisionContext:
          request.decisionContext,

        evidenceAuthority:
          request.evidenceAuthority,

        authorization,

      });


    return {

      authorization,

      handoff,

    };

  }

}


export const councilAuthorizedDecisionInvocation =
  new CouncilAuthorizedDecisionInvocation();
