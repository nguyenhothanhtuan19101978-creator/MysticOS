import {
  securityContextManager,
} from "../../security/context/SecurityContextManager";

import {
  councilWorkLoop,
} from "./CouncilWorkLoop";

import type {
  CouncilWorkRequest,
  CouncilWorkResult,
} from "./CouncilWorkContract";

export interface CouncilAutonomousActivationResult {
  activated: boolean;
  reason: string;
  result: CouncilWorkResult | null;
}

export class CouncilAutonomousActivation {

  async activate(
    request: CouncilWorkRequest,
  ): Promise<CouncilAutonomousActivationResult> {

    const context =
      securityContextManager.getContext();

    if (context === null) {
      return {
        activated: false,
        reason:
          "Council autonomous activation denied: no security context",
        result: null,
      };
    }

    if (context.status !== "VALID") {
      return {
        activated: false,
        reason:
          "Council autonomous activation denied: security context is not VALID",
        result: null,
      };
    }

    if (
      context.authentication.status !==
      "AUTHENTICATED"
    ) {
      return {
        activated: false,
        reason:
          "Council autonomous activation denied: founder is not authenticated",
        result: null,
      };
    }

    if (
      context.session.status !==
      "ACTIVE"
    ) {
      return {
        activated: false,
        reason:
          "Council autonomous activation denied: founder session is not ACTIVE",
        result: null,
      };
    }

    if (
      !context.authorization.capabilities.includes(
        "EVIDENCE_READ",
      )
    ) {
      return {
        activated: false,
        reason:
          "Council autonomous activation denied: EVIDENCE_READ capability missing",
        result: null,
      };
    }

    const result =
      await councilWorkLoop.invoke({
        ...request,
        securityContext: context,
      });

    return {
      activated: true,
      reason:
        "Council autonomous work activated",
      result,
    };
  }
}

export const councilAutonomousActivation =
  new CouncilAutonomousActivation();

