import { securityContextManager } from "../../security/context/SecurityContextManager";

import { CouncilWorkLoop, councilWorkLoop } from "./CouncilWorkLoop";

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
import { CouncilWorkLeaseLostError, isCouncilWorkLeaseLostError } from "./CouncilWorkLeaseLostError";

export interface CouncilAutonomousActivationResult {
  activated: boolean;
  reason: string;
  result: CouncilWorkResult | null;
}

export class CouncilAutonomousActivation {
  private intentSource: CouncilWorkIntentSource;

  private readonly lifecycle: CouncilWorkLifecycleRuntime;

  private readonly workLoop: CouncilWorkLoop;

  private readonly claimOwnerId = globalThis.crypto?.randomUUID?.();
  private readonly claimLeaseMs: number;
  private readonly renewalIntervalMs: number;

  /** A specific resumable continuation is queued at most once per runtime instance. */
  private checkpointResumeKey: string | null = null;

  /** Serializes direct activation callers that share this activation instance. */
  private activationPromise: Promise<CouncilAutonomousActivationResult> | null = null;

  constructor(
    intentSource: CouncilWorkIntentSource = councilWorkIntentQueue,

    lifecycle: CouncilWorkLifecycleRuntime = new CouncilWorkLifecycleRuntime(),

    workLoop: CouncilWorkLoop = councilWorkLoop,
    options: { claimLeaseMs?: number; renewalIntervalMs?: number } = {},
  ) {
    this.intentSource = intentSource;

    this.lifecycle = lifecycle;

    this.workLoop = workLoop;
    this.claimLeaseMs = options.claimLeaseMs ?? 10 * 60 * 1000;
    this.renewalIntervalMs = options.renewalIntervalMs ?? Math.floor(this.claimLeaseMs / 3);
  }

  setCheckpointStore(store: import("./CouncilWorkCheckpointContract").CouncilWorkCheckpointStore): void {
    this.workLoop.setCheckpointStore(store);
  }

  setIntentSource(intentSource: CouncilWorkIntentSource): void {
    if (this.intentSource === intentSource) return;
    this.intentSource = intentSource;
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
    const existing = this.lifecycle.get(workId);
    if (existing?.state === "BLOCKED") {
      this.lifecycle.transition(workId, { type: "REOPEN" });
      return;
    }
    if (existing !== null) {
      throw new Error(`CouncilWork lifecycle already exists: ${workId}`);
    }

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
      const result = await this.workLoop.invoke(activatedRequest);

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

  /**
   * Resume an interrupted durable checkpoint by publishing a normal Council
   * intent. This never restores SecurityContext from storage; a fresh context
   * must be valid before the checkpoint can re-enter the existing queue.
   */
  async enqueuePendingCheckpointIntent(): Promise<{
    queued: boolean;
    reason: string;
  }> {
    const security = this.getValidatedSecurityContext();

    if (security.context === null) {
      return {
        queued: false,
        reason: security.reason,
      };
    }

    const intent = await this.workLoop.getPendingCheckpointIntent();

    // Re-check immediately before publication so a context cleared/revoked
    // while storage was being read cannot enqueue durable work.
    const currentSecurity = this.getValidatedSecurityContext();

    if (currentSecurity.context === null) {
      return {
        queued: false,
        reason: currentSecurity.reason,
      };
    }

    if (intent === null) {
      return {
        queued: false,
        reason: "No eligible pending Council checkpoint",
      };
    }

    const rootWorkId =
      intent.resumeRootWorkId ?? intent.intentId;
    const resumeKey = `${rootWorkId}:${intent.intentId}`;

    if (this.checkpointResumeKey === resumeKey) {
      return {
        queued: false,
        reason: "Checkpoint already queued or handled during this runtime session",
      };
    }

    const publisher = this.intentSource as CouncilWorkIntentSource & {
      publish?: (value: typeof intent) => boolean | void | Promise<boolean>;
    };

    if (typeof publisher.publish !== "function") {
      return {
        queued: false,
        reason: "Council intent source does not support publishing",
      };
    }

    const published = await publisher.publish(intent);

    // A rejected duplicate is also considered handled for this runtime session;
    // it must not be republished on every SecurityContext refresh while active.
    this.checkpointResumeKey = resumeKey;

    return {
      queued: published !== false,
      reason:
        published === false
          ? "Pending checkpoint intent was already queued"
          : "Pending checkpoint re-entered the Council intent queue",
    };
  }

  /*
   * Security MUST be validated before consuming
   * an autonomous intent from the producer.
   */
  activateNext(): Promise<CouncilAutonomousActivationResult> {
    if (this.activationPromise !== null) {
      return this.activationPromise;
    }

    const activation = this.activateNextOnce().finally(() => {
      if (this.activationPromise === activation) {
        this.activationPromise = null;
      }
    });

    this.activationPromise = activation;
    return activation;
  }

  private async activateNextOnce(): Promise<CouncilAutonomousActivationResult> {
    console.log("[TRACE ACTIVATION] ENTER", {
      queueSize: this.intentSource.size?.(),
    });

    const security = this.getValidatedSecurityContext();

    console.log("[TRACE ACTIVATION] SECURITY", {
      valid: security.context !== null,
      reason: security.reason,
      status: security.context?.status,
      authentication: security.context?.authentication.status,
      session: security.context?.session.status,
      hasEvidenceRead:
        security.context?.authorization.capabilities.includes(
          "EVIDENCE_READ",
        ),
    });

    if (security.context === null) {
      console.log("[TRACE ACTIVATION] RETURN SECURITY BLOCK", {
        reason: security.reason,
        queueSize: this.intentSource.size?.(),
      });

      return {
        activated: false,
        reason: security.reason,
        result: null,
      };
    }

    const claimNext = this.intentSource.claimNext;
    const acknowledge = this.intentSource.acknowledge;
    const release = this.intentSource.release;

    if (claimNext && acknowledge && release) {
      if (!this.claimOwnerId) {
        throw new Error("Secure UUID support is required for durable Council intent claims");
      }

      const claim = await claimNext.call(
        this.intentSource,
        this.claimOwnerId,
        this.claimLeaseMs,
      );

      if (claim === null) {
        return {
          activated: false,
          reason: "No autonomous Council work intent available",
          result: null,
        };
      }
      if (!this.intentSource.renew) {
        await release.call(this.intentSource, claim);
        throw new Error("Durable Council intent sources must support lease renewal before execution");
      }

      // Claim acquisition is asynchronous. Revalidate the current authority
      // before constructing the request or entering the work loop.
      const currentSecurity = this.getValidatedSecurityContext();
      if (currentSecurity.context === null) {
        await release.call(this.intentSource, claim);
        return {
          activated: false,
          reason: currentSecurity.reason,
          result: null,
        };
      }

      const request = councilWorkIntentToRequest(
        claim.intent,
        currentSecurity.context,
      );
      if (this.lifecycle.get(request.workId)?.state === "COMPLETED") {
        const acknowledged = await acknowledge.call(this.intentSource, claim);
        return {
          activated: false,
          reason: acknowledged
            ? "Intent was already completed in this runtime and has been acknowledged"
            : "Intent was already completed locally; durable claim acknowledgement is pending recovery",
          result: null,
        };
      }
      try {
        this.startLifecycle(request.workId);
      } catch (lifecycleError) {
        await release.call(this.intentSource, claim);
        throw lifecycleError;
      }

      let leaseLost = false;
      let renewalInFlight: Promise<void> | undefined;
      const assertExecutionLease = (): void => {
        if (leaseLost) throw new CouncilWorkLeaseLostError();
      };
      const renewLease = async (): Promise<void> => {
        if (leaseLost || !this.intentSource.renew) return;
        try {
          const renewed = await this.intentSource.renew.call(this.intentSource, claim, this.claimLeaseMs);
          if (!renewed) {
            leaseLost = true;
            console.warn("[CouncilAutonomousActivation] Lease ownership was lost; stale execution is fenced.", {
              workId: claim.intent.intentId,
            });
          }
        } catch (error) {
          leaseLost = true;
          console.error("[CouncilAutonomousActivation] Lease renewal failed closed; stale execution is fenced.", error);
        }
      };
      const renewalTimer = this.intentSource.renew
        ? setInterval(() => {
            if (!renewalInFlight) {
              renewalInFlight = renewLease().finally(() => {
                renewalInFlight = undefined;
              });
            }
          }, this.renewalIntervalMs)
        : undefined;
      const leasedRequest: CouncilWorkRequest = {
        ...request,
        intentClaim: claim,
        assertExecutionLease,
      };

      try {
        assertExecutionLease();
        const result = await this.workLoop.invoke(leasedRequest);
        if (renewalTimer !== undefined) clearInterval(renewalTimer);
        await renewalInFlight;
        assertExecutionLease();
        this.transitionLifecycle(request, result);

        // A completed work result is durable independently of queue acknowledgement.
        // Ack failure must never be treated as work failure or trigger release/replay.
        let acknowledged = false;
        try {
          acknowledged = await acknowledge.call(this.intentSource, claim);
        } catch (acknowledgeError) {
          console.error("[CouncilAutonomousActivation] Work completed but acknowledgement failed; claim recovery is pending.", {
            workId: request.workId,
            error: acknowledgeError,
          });
        }
        if (!acknowledged) {
          console.error("[CouncilAutonomousActivation] Work completed but durable acknowledgement was not confirmed; do not release the completed claim.", {
            workId: request.workId,
          });
        }
        return {
          activated: true,
          reason: acknowledged
            ? "Council autonomous work activated from durable intent"
            : "Council work completed; durable acknowledgement is pending recovery",
          result,
        };
      } catch (error) {
        if (renewalTimer !== undefined) clearInterval(renewalTimer);
        await renewalInFlight;
        if (isCouncilWorkLeaseLostError(error)) leaseLost = true;
        if (!leaseLost) {
          this.blockLifecycleOnError(request.workId, error);
          try {
            const released = await release.call(this.intentSource, claim);
            if (!released) {
              console.warn("[CouncilAutonomousActivation] Failed work claim could not be released; lease expiry is required for recovery.", {
                workId: request.workId,
              });
            }
          } catch (releaseError) {
            console.error("[CouncilAutonomousActivation] Failed to release durable intent claim.", releaseError);
          }
        }
        throw error;
      } finally {
        if (renewalTimer !== undefined) clearInterval(renewalTimer);
      }
    }

    console.log("[TRACE ACTIVATION] BEFORE GET NEXT INTENT", {
      queueSize: this.intentSource.size?.(),
    });

    if (!this.intentSource.getNextIntent) {
      return {
        activated: false,
        reason: "Council intent source does not implement claim-based consumption",
        result: null,
      };
    }

    const intent = await this.intentSource.getNextIntent();

    console.log("[TRACE ACTIVATION] AFTER GET NEXT INTENT", {
      hasIntent: intent !== null,
      workId: intent?.intentId,
      queueSize: this.intentSource.size?.(),
    });

    if (intent === null) {
      console.log("[TRACE ACTIVATION] RETURN NO INTENT");

      return {
        activated: false,
        reason: "No autonomous Council work intent available",
        result: null,
      };
    }

    const request = councilWorkIntentToRequest(
      intent,
      security.context,
    );

    console.log("[TRACE ACTIVATION] REQUEST CREATED", {
      workId: request.workId,
      queueSize: this.intentSource.size?.(),
    });

    this.startLifecycle(request.workId);

    console.log("[TRACE ACTIVATION] LIFECYCLE STARTED", {
      workId: request.workId,
    });

    try {
      console.log("[TRACE ACTIVATION] BEFORE WORK LOOP", {
        workId: request.workId,
      });

      const result = await this.workLoop.invoke(request);

      console.log("[TRACE ACTIVATION] WORK LOOP RESULT", {
        workId: request.workId,
        status: result.status,
      });

      this.transitionLifecycle(request, result);

      return {
        activated: true,
        reason: "Council autonomous work activated from intent",
        result,
      };
    } catch (error) {
      console.log("[TRACE ACTIVATION] WORK LOOP ERROR", {
        workId: request.workId,
        error,
      });

      this.blockLifecycleOnError(request.workId, error);

      throw error;
    }
  }
}

export const councilAutonomousActivation =
  new CouncilAutonomousActivation();
