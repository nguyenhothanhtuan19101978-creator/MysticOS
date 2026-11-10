import { CouncilDailyWorkInvocation } from "../../bicanh/consultation/daily/CouncilDailyWorkInvocation";

import type {
  CouncilDailyWorkRequest,
  CouncilDailyWorkResponse,
} from "../../bicanh/consultation/daily/CouncilDailyWorkContract";

import { councilWorkContinuationResolver } from "./CouncilWorkContinuationResolver";

import {
  CouncilWorkContinuationExecutor,
  councilWorkContinuationExecutor,
} from "./CouncilWorkContinuationExecutor";

import type {
  CouncilWorkRequest,
  CouncilWorkResult,
  CouncilWorkIteration,
} from "./CouncilWorkContract";

import { InMemoryCouncilWorkContinuityStore } from "./InMemoryCouncilWorkContinuityStore";

import type {
  CouncilWorkContinuityRequest,
  CouncilWorkContinuityStore,
} from "./CouncilWorkContinuityContract";

import type {
  CouncilWorkCheckpoint,
  CouncilWorkCheckpointPhase,
  CouncilWorkCheckpointRequest,
  CouncilWorkCheckpointResult,
  CouncilWorkCheckpointStore,
} from "./CouncilWorkCheckpointContract";

import { InMemoryCouncilWorkCheckpointStore } from "./InMemoryCouncilWorkCheckpointStore";

import { BrowserLocalStorageCouncilWorkCheckpointStore } from "./BrowserLocalStorageCouncilWorkCheckpointStore";

import { CouncilWorkCheckpointIntentInterpreter } from "./CouncilWorkCheckpointIntentInterpreter";

import { InMemoryCouncilContinuationOperationLedger } from "./CouncilContinuationOperationLedger";

import type { CouncilContinuationOperationLedger } from "./CouncilContinuationOperationLedger";

import type { CouncilWorkIntent, CouncilWorkIntentClaim } from "./CouncilWorkIntentSource";
import { CouncilWorkLeaseLostError, isCouncilWorkLeaseLostError } from "./CouncilWorkLeaseLostError";

function createDefaultCheckpointStore(): CouncilWorkCheckpointStore {
  const isVitest =
    typeof process !== "undefined" &&
    process.env?.VITEST === "true";

  if (typeof window !== "undefined" && !isVitest) {
    // Resolve localStorage lazily so storage policy errors are surfaced on save/load,
    // not hidden by falling back to ephemeral in-memory state.
    return new BrowserLocalStorageCouncilWorkCheckpointStore({
      getItem: (key) => window.localStorage.getItem(key),
      setItem: (key, value) => window.localStorage.setItem(key, value),
    });
  }

  return new InMemoryCouncilWorkCheckpointStore();
}

function toPersistedContinuityRequest(
  request: CouncilDailyWorkRequest,
): CouncilWorkContinuityRequest {
  return {
    requester: request.requester,
    workId: request.workId,
    objective: request.objective,
    question: request.question,
    checkpoint: request.checkpoint,
    resource: request.resource,
    // Raw Reality Inspection payload may include observed page text. Re-inspect on replay.
    realityInspection: null,
  };
}

function toCheckpointRequest(
  request: CouncilDailyWorkRequest,
): CouncilWorkCheckpointRequest {
  return {
    requester: request.requester,
    workId: request.workId,
    objective: request.objective,
    question: request.question,
    checkpoint: request.checkpoint,
    resource: request.resource,
    // Checkpoints store provenance/interpretation, not observed page payload.
    realityInspection: null,
  };
}

export class CouncilWorkLoop {
  static readonly DEFAULT_MAX_ITERATIONS = 8;

  private readonly dailyWork: CouncilDailyWorkInvocation;

  private readonly continuityStore: CouncilWorkContinuityStore;

  private readonly continuationExecutor: CouncilWorkContinuationExecutor;

  private checkpointStore: CouncilWorkCheckpointStore;

  private readonly continuationOperationLedger: CouncilContinuationOperationLedger;

  private readonly checkpointIntentInterpreter =
    new CouncilWorkCheckpointIntentInterpreter();

  constructor(
    dailyWork: CouncilDailyWorkInvocation = new CouncilDailyWorkInvocation(),
    continuityStore: CouncilWorkContinuityStore = new InMemoryCouncilWorkContinuityStore(),
    continuationExecutor: CouncilWorkContinuationExecutor = councilWorkContinuationExecutor,
    checkpointStore: CouncilWorkCheckpointStore = createDefaultCheckpointStore(),
    continuationOperationLedger: CouncilContinuationOperationLedger =
      new InMemoryCouncilContinuationOperationLedger(),
  ) {
    this.dailyWork = dailyWork;
    this.continuityStore = continuityStore;
    this.continuationExecutor = continuationExecutor;
    this.checkpointStore = checkpointStore;
    this.continuationOperationLedger = continuationOperationLedger;
  }

  setCheckpointStore(checkpointStore: CouncilWorkCheckpointStore): void {
    this.checkpointStore = checkpointStore;
  }

  private async persistCheckpoint(
    rootWorkId: string,
    request: CouncilDailyWorkRequest,
    phase: CouncilWorkCheckpointPhase,
    result: CouncilWorkCheckpointResult | null,
    claim?: CouncilWorkIntentClaim,
  ): Promise<void> {
    const checkpoint: CouncilWorkCheckpoint = {
      schemaVersion: 1,
      rootWorkId,
      workId: request.workId,
      phase,
      request: toCheckpointRequest(request),
      result,
      updatedAt: new Date().toISOString(),
    };

    if (claim) {
      if (!this.checkpointStore.saveFenced) {
        throw new Error("Fenced Council checkpoint store is required for durable claim execution");
      }
      const saved = await this.checkpointStore.saveFenced(checkpoint, claim);
      if (!saved) throw new CouncilWorkLeaseLostError();
      return;
    }
    await this.checkpointStore.save(checkpoint);
  }

  private createVerifiedResultSnapshot(
    response: CouncilDailyWorkResponse,
    request: CouncilDailyWorkRequest,
  ): CouncilWorkCheckpointResult | null {
    const authority = response.authority;
    const evidenceContext = response.decisionContext?.evidence;

    if (
      authority.authoritative !== true ||
      authority.complete !== true ||
      authority.available !== true ||
      authority.state !== "AUTHORITATIVE" ||
      !Array.isArray(authority.reasons) ||
      !authority.reasons.includes("BICANH_EVIDENCE_AUTHORITATIVE") ||
      response.evidenceAvailable !== true ||
      !["OBSERVED", "PARTIAL", "UNAVAILABLE"].includes(response.reality.assessment) ||
      !["INFO", "WARNING", "CRITICAL"].includes(response.reality.severity) ||
      !evidenceContext ||
      response.checkpoint !== request.checkpoint ||
      evidenceContext.checkpoint !== response.checkpoint ||
      typeof evidenceContext.resource !== "string" ||
      evidenceContext.resource.trim().length === 0 ||
      (
        request.resource !== undefined &&
        request.resource !== evidenceContext.resource
      )
    ) {
      return null;
    }

    return {
      kind: "COUNCIL_DAILY_WORK_CHECKPOINT_RESULT",
      checkpoint: response.checkpoint,
      capturedAt: response.capturedAt,
      assessment: response.reality.assessment as
        CouncilWorkCheckpointResult["assessment"],
      severity: response.reality.severity as
        CouncilWorkCheckpointResult["severity"],
      decisionReady: response.decisionContext.decisionReady,
      evidenceAvailable: response.evidenceAvailable,
      authority: {
        state: authority.state,
        authoritative: authority.authoritative,
        complete: authority.complete,
        available: authority.available,
        reasons: [...authority.reasons],
      },
      evidenceProvenance: {
        kind: "COUNCIL_WORK_CHECKPOINT_EVIDENCE_PROVENANCE",
        resource: evidenceContext.resource,
        checkpoint: response.checkpoint,
        capturedAt: response.capturedAt,
        authorityReasons: [...authority.reasons],
      },
      changes: [...response.changes.items],
      decisions: [...response.decisions.items],
      risks: [...response.risks.items],
      nextWork: response.nextWork.map((item) => ({
        id: item.id,
        title: item.title,
        reason: item.reason,
        priority: item.priority,
        evidenceBasis: [...item.evidenceBasis],
        decisionRequired: item.decisionRequired,
      })),
    };
  }

  async getPendingCheckpointIntent(): Promise<CouncilWorkIntent | null> {
    const checkpoint = await this.checkpointStore.loadActive();
    const interpretation = this.checkpointIntentInterpreter.interpret(checkpoint);

    return interpretation.status === "RESUME"
      ? interpretation.intent
      : null;
  }

  async invoke(request: CouncilWorkRequest): Promise<CouncilWorkResult> {
    const maxIterations =
      request.maxIterations ?? CouncilWorkLoop.DEFAULT_MAX_ITERATIONS;

    if (maxIterations < 1) {
      throw new Error("Council Work maxIterations must be at least 1");
    }

    let currentRequest: CouncilDailyWorkRequest = {
      requester: request.requester,

      workId: request.workId,

      objective: request.objective,

      question: request.question,

      checkpoint: request.checkpoint,

      resource: request.resource,

      realityInspection: request.realityInspection,

      securityContext: request.securityContext,
      assertExecutionLease: request.assertExecutionLease,
    };

    const iterations: CouncilWorkIteration[] = [];

    const rootWorkId = request.rootWorkId ?? request.workId;
    const seenContinuations = new Set<string>();

    request.assertExecutionLease?.();
    await this.persistCheckpoint(rootWorkId, currentRequest, "RUNNING", null, request.intentClaim);

    await this.continuityStore.save({
      workId: currentRequest.workId,
      request: toPersistedContinuityRequest(currentRequest),
      updatedAt: new Date().toISOString(),
    });

    for (let index = 0; index < maxIterations; index += 1) {
      let response: CouncilDailyWorkResponse;

      /*
       * Phase 4 failure boundary.
       *
       * Daily Work is allowed to fail when the canonical
       * evidence substrate cannot establish authoritative
       * evidence.
       *
       * The failure MUST NOT be converted into a fabricated
       * CouncilDailyWorkResponse or Decision Context.
       *
       * Instead Council Work terminates honestly as BLOCKED.
       */
      try {
        request.assertExecutionLease?.();
        response = await this.dailyWork.invoke(currentRequest);
        request.assertExecutionLease?.();
      } catch (error) {
        if (isCouncilWorkLeaseLostError(error)) throw error;
        await this.persistCheckpoint(rootWorkId, currentRequest, "BLOCKED", null, request.intentClaim);

        console.error(
          "=== COUNCIL WORK DAILY WORK FAILED ===",
          JSON.stringify(
            {
              iterationIndex: index,
              workId: request.workId,
              checkpoint: request.checkpoint,
              error:
                error instanceof Error
                  ? {
                      name: error.name,
                      message: error.message,
                      stack: error.stack,
                    }
                  : String(error),
            },
            null,
            2,
          ),
        );

        return {
          kind: "COUNCIL_WORK",

          workId: request.workId,

          status: "BLOCKED",

          iterations,

          finalResponse: null,

          failure: {
            code: "DAILY_WORK_FAILED",

            message: error instanceof Error ? error.message : String(error),

            iterationIndex: index,
          },
        };
      }

      const verifiedSnapshot = this.createVerifiedResultSnapshot(
        response,
        currentRequest,
      );

      if (verifiedSnapshot === null) {
        await this.persistCheckpoint(rootWorkId, currentRequest, "BLOCKED", null, request.intentClaim);

        return {
          kind: "COUNCIL_WORK",
          workId: request.workId,
          status: "BLOCKED",
          iterations,
          finalResponse: response,
          failure: {
            code: "DAILY_WORK_FAILED",
            message: "Council work checkpoint rejected a result without authoritative evidence provenance",
            iterationIndex: index,
          },
        };
      }

      await this.persistCheckpoint(
        rootWorkId,
        currentRequest,
        response.nextWork.length === 0 ? "COMPLETED" : "CONTINUATION_PENDING",
        verifiedSnapshot,
        request.intentClaim,
      );

      if (response.nextWork.length === 0) {
        iterations.push({
          index,

          request: currentRequest,

          response,

          continuation: null,
        });
        await this.continuityStore.clear(currentRequest.workId);

        return {
          kind: "COUNCIL_WORK",

          workId: request.workId,

          status: "COMPLETED",

          iterations,

          finalResponse: response,
        };
      }

      const nextWork = response.nextWork[0];

      console.log(
        "=== WORK LOOP BEFORE RESOLVE ===",
        JSON.stringify(
          {
            index,

            action: nextWork.id,

            hasRealityInspection:
              currentRequest.realityInspection !== null &&
              currentRequest.realityInspection !== undefined,

            realityInspectionStatus: currentRequest.realityInspection?.status,

            observationCount:
              currentRequest.realityInspection?.observations?.length,
          },
          null,
          2,
        ),
      );

      const continuation = councilWorkContinuationResolver.resolve(
        currentRequest,
        nextWork,
      );

      if (continuation === null) {
        await this.persistCheckpoint(rootWorkId, currentRequest, "BLOCKED", verifiedSnapshot, request.intentClaim);

        iterations.push({
          index,

          request: currentRequest,

          response,

          continuation: null,
        });

        return {
          kind: "COUNCIL_WORK",

          workId: request.workId,

          status: "BLOCKED",

          iterations,

          finalResponse: response,
        };
      }

      const continuationKey = [
        currentRequest.checkpoint,

        continuation.action,
      ].join(":");

      if (seenContinuations.has(continuationKey)) {
        await this.persistCheckpoint(rootWorkId, currentRequest, "BLOCKED", verifiedSnapshot, request.intentClaim);

        iterations.push({
          index,

          request: currentRequest,

          response,

          continuation,
        });

        return {
          kind: "COUNCIL_WORK",

          workId: request.workId,

          status: "BLOCKED",

          iterations,

          finalResponse: response,
        };
      }

      seenContinuations.add(continuationKey);

      // Record a privacy-minimized operation attempt before dispatch. The ledger
      // detects replay but never suppresses execution; the provider must own
      // durable effect deduplication before a retry can be skipped.
      const operationAttempt = await this.continuationOperationLedger.recordAttempt({
        rootWorkId,
        sourceWorkId: continuation.sourceWorkId,
        checkpoint: currentRequest.checkpoint,
        sourceNextWorkId: continuation.sourceNextWorkId,
        action: continuation.action,
        requestFingerprint: JSON.stringify([
          continuation.request.workId,
          continuation.request.checkpoint,
          continuation.request.objective,
          continuation.request.question,
          continuation.request.resource ?? null,
        ]),
      });
      if (operationAttempt.replayDetected) {
        console.warn(
          "[CouncilWorkLoop] continuation replay observed; execution remains enabled",
          {
            operationId: operationAttempt.operationId,
            attemptCount: operationAttempt.attemptCount,
          },
        );
      }

      // Re-check fencing after the asynchronous ledger write and immediately
      // before dispatch so an expired claim cannot start a continuation.
      request.assertExecutionLease?.();
      const execution = await this.continuationExecutor.execute(
        continuation,
        operationAttempt.operationId,
      );
      request.assertExecutionLease?.();

      if (continuation.action === "INSPECT-REALITY" && !execution.executed) {
        await this.persistCheckpoint(rootWorkId, currentRequest, "BLOCKED", verifiedSnapshot, request.intentClaim);

        iterations.push({
          index,

          request: currentRequest,

          response,

          continuation,
        });

        return {
          kind: "COUNCIL_WORK",

          workId: request.workId,

          status: "BLOCKED",

          iterations,

          finalResponse: response,
        };
      }
      if (
        (continuation.action === "ACQUIRE-EVIDENCE" ||
          continuation.action === "VERIFY-EVIDENCE-AUTHORITY" ||
          continuation.action === "COMPLETE-DECISION-CONTEXT") &&
        !execution.executed
      ) {
        await this.persistCheckpoint(rootWorkId, currentRequest, "BLOCKED", verifiedSnapshot, request.intentClaim);

        iterations.push({
          index,

          request: currentRequest,

          response,

          continuation,
        });

        return {
          kind: "COUNCIL_WORK",

          workId: request.workId,

          status: "BLOCKED",

          iterations,

          finalResponse: response,
        };
      }

      iterations.push({
        index,

        request: currentRequest,

        response,

        continuation,
      });

      let nextRequest: CouncilDailyWorkRequest = continuation.request;

      if (
        execution.action === "INSPECT-REALITY" &&
        execution.realityInspection?.report
      ) {
        nextRequest = {
          ...continuation.request,

          realityInspection: execution.realityInspection.report,
        };
      }
      await this.continuityStore.save({
        workId: nextRequest.workId,
        request: toPersistedContinuityRequest(nextRequest),
        updatedAt: new Date().toISOString(),
      });

      // Persist the next exact request before either iterating or returning MAX_ITERATIONS.
      // Recovery replays it only after a new SecurityContext has passed activation checks.
      await this.persistCheckpoint(
        rootWorkId,
        nextRequest,
        "RUNNING",
        verifiedSnapshot,
        request.intentClaim,
      );
      if (index + 1 >= maxIterations) {
        return {
          kind: "COUNCIL_WORK",
          workId: request.workId,
          status: "MAX_ITERATIONS",
          iterations,
          finalResponse: response,
        };
      }

      console.log(
        "=== WORK LOOP NEXT REQUEST ===",
        JSON.stringify(
          {
            index,

            continuationAction: continuation.action,

            hasRealityInspection:
              nextRequest.realityInspection !== null &&
              nextRequest.realityInspection !== undefined,

            realityInspectionStatus: nextRequest.realityInspection?.status,

            observationCount:
              nextRequest.realityInspection?.observations?.length,
          },
          null,
          2,
        ),
      );

      currentRequest = nextRequest;
    }

    throw new Error("Council Work loop terminated unexpectedly");
  }
}

export const councilWorkLoop = new CouncilWorkLoop();
