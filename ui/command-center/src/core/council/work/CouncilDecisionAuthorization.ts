import {
  securityContextIntegrityGate,
} from "../../security/context/integrity/SecurityContextIntegrityGate";

import type {
  CouncilDecisionAuthorizationRequest,
  CouncilDecisionAuthorizationResult,
} from "./CouncilDecisionAuthorizationContract";


export class CouncilDecisionAuthorization {


  authorize(
    request:
      CouncilDecisionAuthorizationRequest,
  ):
    CouncilDecisionAuthorizationResult {


    const blocked =
      (
        reason:
          string,
      ):
        CouncilDecisionAuthorizationResult => ({

          state:
            "BLOCKED",

          authorized:
            false,

          reason,

        });


    if (
      !request.decisionRequest
    ) {

      return blocked(
        "Council decision request is missing",
      );

    }


    if (
      !request.decisionRequest.requester.trim()
    ) {

      return blocked(
        "Council decision requester is missing",
      );

    }


    if (
      !request.decisionRequest.question.trim()
    ) {

      return blocked(
        "Council decision question is missing",
      );

    }


    if (
      !request.decisionRequest.reason.trim()
    ) {

      return blocked(
        "Council decision reason is missing",
      );

    }


    const securityIntegrity =
      securityContextIntegrityGate.check(
        request.securityContext,
      );


    if (
      !securityIntegrity.allowed
    ) {

      return blocked(
        `Security context integrity denied: ${securityIntegrity.reason}`,
      );

    }


    if (
      request.securityContext.status !==
      "VALID"
    ) {

      return blocked(
        "Security context is not valid",
      );

    }


    if (
      request.securityContext.authentication.status !==
      "AUTHENTICATED"
    ) {

      return blocked(
        "Security context is not authenticated",
      );

    }


    if (
      request.securityContext.session.status !==
      "ACTIVE"
    ) {

      return blocked(
        "Security context session is not active",
      );

    }


    if (
      !request.decisionContext
    ) {

      return blocked(
        "Council decision context is missing",
      );

    }


    if (
      request.decisionContext.decisionReady !==
      true
    ) {

      return blocked(
        "Council decision context is not decision-ready",
      );

    }


    if (
      request.evidenceAuthority.state !==
      "AUTHORITATIVE"
    ) {

      return blocked(
        `Evidence authority is not authoritative: ${request.evidenceAuthority.state}`,
      );

    }


    if (
      request.evidenceAuthority.authoritative !==
      true
    ) {

      return blocked(
        "Evidence authority is not authoritative",
      );

    }


    if (
      request.evidenceAuthority.complete !==
      true
    ) {

      return blocked(
        "Evidence authority is incomplete",
      );

    }


    if (
      request.evidenceAuthority.available !==
      true
    ) {

      return blocked(
        "Evidence authority is unavailable",
      );

    }


    return {

      state:
        "AUTHORIZED",

      authorized:
        true,

      reason:
        "Council decision authorization granted",

    };

  }

}


export const councilDecisionAuthorization =
  new CouncilDecisionAuthorization();
