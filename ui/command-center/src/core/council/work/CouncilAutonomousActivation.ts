import { securityContextManager } from "../../security/context/SecurityContextManager";

import { councilWorkLoop } from "./CouncilWorkLoop";

import {
  councilWorkIntentQueue,
  councilWorkIntentToRequest,
  type CouncilWorkIntentSource,
} from "./CouncilWorkIntentSource";

import type {
  CouncilWorkRequest,
  CouncilWorkResult,
} from "./CouncilWorkContract";

import { CouncilWorkLifecycleRuntime } from "./CouncilWorkLifecycleRuntime";

export interface CouncilAutonomousActivationResult {
  activated: boolean;
  reason: string;
  result: CouncilWorkResult | null;
}

export class CouncilAutonomousActivation {
  private readonly intentSource: CouncilWorkIntentSource;

  private readonly lifecycle: CouncilWorkLifecycleRuntime;

  constructor(
    intentSource: CouncilWorkIntentSource = councilWorkIntentQueue,

    lifecycle: CouncilWorkLifecycleRuntime = new CouncilWorkLifecycleRuntime(),
  ) {
    this.intentSource = intentSource;

    this.lifecycle = lifecycle;
  }

  private getValidatedSecurityContext() {
    const context = securityContextManager.getContext();

    if (context === null) {
      return {
        context: null,
        reason: "Council autonomous activation denied: no security context",
      };
    }

    if (context.status !== "VALID") {
      return {
        context: null,
        reason:
          "Council autonomous activation denied: security context is not VALID",
      };
    }

    if (context.authentication.status !== "AUTHENTICATED") {
      return {
        context: null,
        reason:
          "Council autonomous activation denied: founder is not authenticated",
      };
    }

    if (context.session.status !== "ACTIVE") {
      return {
        context: null,
        reason:
          "Council autonomous activation denied: founder session is not ACTIVE",
      };
    }

    if (!context.authorization.capabilities.includes("EVIDENCE_READ")) {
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

  private startLifecycle(workId: string): void {
    this.lifecycle.create(workId);

    this.lifecycle.transition(workId, {
      type: "START",
    });
  }

  private transitionLifecycle(
    request: CouncilWorkRequest,

    result: CouncilWorkResult,
  ): void {
    switch (result.status) {
      case "COMPLETED":
        this.lifecycle.transition(request.workId, {
          type: "COMPLETE",
        });

        return;

      case "BLOCKED":
        this.lifecycle.transition(request.workId, {
          type: "BLOCK",
          reason: result.failure?.message ?? "Council Work blocked",
        });

        return;

      case "MAX_ITERATIONS":
        this.lifecycle.transition(request.workId, {
          type: "BLOCK",
          reason: "Council Work reached maximum iterations",
        });

        return;
    }
  }

  private blockLifecycleOnError(
    workId: string,

    error: unknown,
  ): void {
    const message = error instanceof Error ? error.message : String(error);

    const lifecycle = this.lifecycle.get(workId);

    if (
      lifecycle === null ||
      lifecycle.state === "COMPLETED" ||
      lifecycle.state === "BLOCKED"
    ) {
      return;
    }

    this.lifecycle.transition(workId, {
      type: "BLOCK",
      reason: message,
    });
  }

  async activate(
    request: CouncilWorkRequest,
  ): Promise<CouncilAutonomousActivationResult> {
    const security = this.getValidatedSecurityContext();

    if (security.context === null) {
      return {
        activated: false,
        reason: security.reason,
        result: null,
      };
    }

    const activatedRequest: CouncilWorkRequest = {
      ...request,

      securityContext: security.context,
    };

    this.startLifecycle(activatedRequest.workId);

    try {
      const result = await councilWorkLoop.invoke(activatedRequest);

      this.transitionLifecycle(activatedRequest, result);

      return {
        activated: true,

        reason: "Council autonomous work activated",

        result,
      };
    } catch (error) {
      this.blockLifecycleOnError(activatedRequest.workId, error);

      throw error;
    }
  }

      /*
   * Security MUST be validated before consuming
   * an autonomous intent from the producer.
   */
  async activateNext(): Promise<CouncilAutonomousActivationResult> {
    const security = this.getValidatedSecurityContext();

    if (security.context === null) {
      return {
        activated: false,
        reason: security.reason,
        result: null,
      };
    }

    const intent = await this.intentSource.getNextIntent();

    if (intent === null) {
      return {
        activated: false,
        reason: "No autonomous Council work intent available",
        result: null,
      };
    }

    const request = councilWorkIntentToRequest(intent, security.context);

    this.startLifecycle(request.workId);

    try {
      const result = await councilWorkLoop.invoke(request);

      this.transitionLifecycle(request, result);

      return {
        activated: true,

        reason: "Council autonomous work activated from intent",

        result,
      };
    } catch (error) {
      this.blockLifecycleOnError(request.workId, error);

      throw error;
    }
  }
}

export const councilAutonomousActivation = new CouncilAutonomousActivation();
