import {
  securityContextManager,
} from "../../security/context/SecurityContextManager";

import {
  councilWorkLoop,
} from "./CouncilWorkLoop";

import {
  councilWorkIntentQueue,
  councilWorkIntentToRequest,
  type CouncilWorkIntentSource,
} from "./CouncilWorkIntentSource";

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

  private readonly intentSource:
    CouncilWorkIntentSource;

  constructor(
    intentSource:
      CouncilWorkIntentSource =
        councilWorkIntentQueue,
  ) {
    this.intentSource =
      intentSource;
  }

  private getValidatedSecurityContext() {
    const context =
      securityContextManager.getContext();

    if (context === null) {
      return {
        context: null,
        reason:
          "Council autonomous activation denied: no security context",
      };
    }

    if (context.status !== "VALID") {
      return {
        context: null,
        reason:
          "Council autonomous activation denied: security context is not VALID",
      };
    }

    if (
      context.authentication.status !==
      "AUTHENTICATED"
    ) {
      return {
        context: null,
        reason:
          "Council autonomous activation denied: founder is not authenticated",
      };
    }

    if (
      context.session.status !==
      "ACTIVE"
    ) {
      return {
        context: null,
        reason:
          "Council autonomous activation denied: founder session is not ACTIVE",
      };
    }

    if (
      !context.authorization.capabilities.includes(
        "EVIDENCE_READ",
      )
    ) {
      return {
        context: null,
        reason:
          "Council autonomous activation denied: EVIDENCE_READ capability missing",
      };
    }

    return {
      context,
      reason: "",
    };
  }

  async activate(
    request:
      CouncilWorkRequest,
  ): Promise<CouncilAutonomousActivationResult> {

    const security =
      this.getValidatedSecurityContext();

    if (security.context === null) {
      return {
        activated: false,
        reason: security.reason,
        result: null,
      };
    }

    const result =
      await councilWorkLoop.invoke({
        ...request,
        securityContext:
          security.context,
      });

    return {
      activated: true,
      reason:
        "Council autonomous work activated",
      result,
    };
  }

  async activateNext():
    Promise<CouncilAutonomousActivationResult> {

    /*
     * Security MUST be validated before consuming
     * an autonomous intent from the producer.
     */
    const security =
      this.getValidatedSecurityContext();

    if (security.context === null) {
      return {
        activated: false,
        reason: security.reason,
        result: null,
      };
    }

    const intent =
      await this.intentSource.getNextIntent();

    if (intent === null) {
      return {
        activated: false,
        reason:
          "No autonomous Council work intent available",
        result: null,
      };
    }

    const request =
      councilWorkIntentToRequest(
        intent,
        security.context,
      );

    const result =
      await councilWorkLoop.invoke(
        request,
      );

    return {
      activated: true,
      reason:
        "Council autonomous work activated from intent",
      result,
    };
  }
}

export const councilAutonomousActivation =
  new CouncilAutonomousActivation();