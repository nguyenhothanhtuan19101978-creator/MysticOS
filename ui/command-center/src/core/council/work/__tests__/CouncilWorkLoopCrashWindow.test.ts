import { describe, expect, it } from "vitest";
import { CouncilWorkLoop } from "../CouncilWorkLoop";
import { InMemoryCouncilWorkCheckpointStore } from "../InMemoryCouncilWorkCheckpointStore";
import type {
  CouncilWorkContinuityRecord,
  CouncilWorkContinuityStore,
} from "../CouncilWorkContinuityContract";
import type { CouncilWorkCheckpoint } from "../CouncilWorkCheckpointContract";
import type { CouncilWorkContinuation } from "../CouncilWorkContract";
import { InMemoryCouncilContinuationOperationLedger } from "../CouncilContinuationOperationLedger";

class CrashOnceContinuityStore implements CouncilWorkContinuityStore {
  private saveCount = 0;
  crashAfterContinuation = true;

  async save(_record: CouncilWorkContinuityRecord): Promise<void> {
    this.saveCount += 1;
    // First save is the initial request. The second occurs after the
    // continuation executor has returned but before RUNNING is checkpointed.
    if (this.crashAfterContinuation && this.saveCount === 2) {
      throw new Error("simulated process loss after continuation effect");
    }
  }

  async load(_workId: string): Promise<CouncilWorkContinuityRecord | null> {
    return null;
  }

  async loadActive(): Promise<CouncilWorkContinuityRecord | null> {
    return null;
  }

  async clear(_workId: string): Promise<void> {}
}

function dailyWorkResponse(withContinuation: boolean): never {
  return {
    kind: "COUNCIL_DAILY_WORK",
    workId: "CRASH-WINDOW-WORK",
    objective: "Exercise continuation replay",
    checkpoint: "CRASH-WINDOW-CHECKPOINT",
    capturedAt: "2026-11-08T00:00:00.000Z",
    authority: {
      authoritative: true,
      state: "AUTHORITATIVE",
      complete: true,
      available: true,
      reasons: ["BICANH_EVIDENCE_AUTHORITATIVE"],
    },
    decisionContext: {
      evidence: {
        checkpoint: "CRASH-WINDOW-CHECKPOINT",
        resource: "crash-window-resource",
      },
      decisionReady: true,
    },
    reality: {
      assessment: "OBSERVED",
      severity: "INFO",
      decisionReady: true,
      evidenceAvailable: true,
    },
    changes: { items: [] },
    decisions: { items: [] },
    risks: { items: [] },
    nextWork: withContinuation ? [{
      id: "CRASH-WINDOW-CHECKPOINT:INSPECT-REALITY",
      title: "Inspect Reality",
      reason: "Crash-window test",
      priority: "HIGH",
      evidenceBasis: [],
      decisionRequired: false,
    }] : [],
    evidenceAvailable: true,
  } as never;
}

describe("CouncilWorkLoop continuation crash window", () => {
  it("replays a completed continuation after a crash before the next checkpoint; effect boundary must deduplicate", async () => {
    const checkpointStore = new InMemoryCouncilWorkCheckpointStore();
    const continuityStore = new CrashOnceContinuityStore();
    let dailyWorkInvocations = 0;
    const dailyWork = {
      invoke: async () => {
        dailyWorkInvocations += 1;
        return dailyWorkResponse(dailyWorkInvocations <= 2);
      },
    };

    let executorInvocations = 0;
    let committedEffects = 0;
    const committedEffectKeys = new Set<string>();
    const operationLedger = new InMemoryCouncilContinuationOperationLedger();
    const operationAttempts: Array<{ operationId: string; attemptCount: number; replayDetected: boolean }> = [];
    const observedOperationLedger = {
      recordAttempt: async (input: Parameters<typeof operationLedger.recordAttempt>[0]) => {
        const result = await operationLedger.recordAttempt(input);
        operationAttempts.push(result);
        return result;
      },
    };
    const executor = {
      execute: async (continuation: CouncilWorkContinuation) => {
        executorInvocations += 1;
        const effectKey = [
          continuation.request.workId,
          continuation.action,
        ].join(":");

        // Model the idempotency contract required at a real side-effecting
        // boundary. Delivery may replay; applying the same effect may not.
        if (!committedEffectKeys.has(effectKey)) {
          committedEffectKeys.add(effectKey);
          committedEffects += 1;
        }

        return {
          action: continuation.action,
          executed: true,
          realityInspection: null,
          realityInspectionReport: null,
          evidenceWork: null,
          decisionContext: null,
        };
      },
    };

    const request = {
      requester: "CRASH-WINDOW-TEST",
      workId: "CRASH-WINDOW-WORK",
      objective: "Exercise continuation replay",
      question: "Can the continuation be replayed safely?",
      checkpoint: "CRASH-WINDOW-CHECKPOINT",
      resource: "crash-window-resource",
      securityContext: {} as never,
    };

    const firstLoop = new CouncilWorkLoop(
      dailyWork as never,
      continuityStore,
      executor as never,
      checkpointStore,
      observedOperationLedger,
    );

    await expect(firstLoop.invoke(request)).rejects.toThrow(
      "simulated process loss after continuation effect",
    );

    const interrupted = await checkpointStore.loadActive();
    expect(interrupted?.phase).toBe("CONTINUATION_PENDING");
    expect(executorInvocations).toBe(1);
    expect(committedEffects).toBe(1);
    expect(operationAttempts).toHaveLength(1);
    expect(operationAttempts[0]).toMatchObject({ attemptCount: 1, replayDetected: false });

    // A new loop instance represents a restarted runtime. The checkpoint
    // still points at the request that produced the continuation.
    continuityStore.crashAfterContinuation = false;
    const restartedLoop = new CouncilWorkLoop(
      dailyWork as never,
      continuityStore,
      executor as never,
      checkpointStore,
      observedOperationLedger,
    );

    const pending = await restartedLoop.getPendingCheckpointIntent();
    expect(pending).toMatchObject({
      intentId: "CRASH-WINDOW-WORK",
      checkpoint: "CRASH-WINDOW-CHECKPOINT",
    });

    const replayResult = await restartedLoop.invoke({
      ...request,
      rootWorkId: pending?.resumeRootWorkId,
    });

    expect(replayResult.status).toBe("COMPLETED");
    expect(executorInvocations).toBe(2);
    expect(operationAttempts).toHaveLength(2);
    expect(operationAttempts[1].operationId).toBe(operationAttempts[0].operationId);
    expect(operationAttempts[1]).toMatchObject({ attemptCount: 2, replayDetected: true });
    // The executor was delivered twice, but its idempotent effect boundary
    // committed only once for the stable work/action identity.
    expect(committedEffects).toBe(1);

    const completed = await checkpointStore.loadActive() as CouncilWorkCheckpoint | null;
    expect(completed?.phase).toBe("COMPLETED");
  });
});
