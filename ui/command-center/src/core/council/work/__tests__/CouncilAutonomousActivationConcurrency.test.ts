import { beforeEach, describe, expect, it, vi } from "vitest";

import { CouncilAutonomousActivation } from "../CouncilAutonomousActivation";
import { CouncilWorkLifecycleRuntime } from "../CouncilWorkLifecycleRuntime";
import {
  CouncilWorkIntentQueue,
  type CouncilWorkIntent,
} from "../CouncilWorkIntentSource";
import { securityContextManager } from "../../../security/context/SecurityContextManager";
import { createTestSecurityContext } from "../../../security/context/__tests__/createTestSecurityContext";

function createIntent(intentId: string): CouncilWorkIntent {
  return {
    intentId,
    requester: "council-concurrency-regression",
    objective: "Verify activation serialization",
    question: "Can concurrent callers consume work safely?",
    checkpoint: `CHECKPOINT-${intentId}`,
  };
}

describe("CouncilAutonomousActivation concurrency", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    securityContextManager.clearContext();
    securityContextManager.setContext(createTestSecurityContext());
  });

  it("shares one in-flight activation instead of consuming a second intent", async () => {
    const intentSource = new CouncilWorkIntentQueue();
    intentSource.publish(createIntent("CONCURRENT-001"));
    intentSource.publish(createIntent("CONCURRENT-002"));

    let releaseFirst!: () => void;
    const firstWorkGate = new Promise<void>((resolve) => {
      releaseFirst = resolve;
    });

    let activeExecutions = 0;
    let maxActiveExecutions = 0;
    const invoke = vi.fn(async (request: { workId: string }) => {
      activeExecutions += 1;
      maxActiveExecutions = Math.max(maxActiveExecutions, activeExecutions);

      if (request.workId === "CONCURRENT-001") {
        await firstWorkGate;
      }

      activeExecutions -= 1;
      return {
        kind: "COUNCIL_WORK" as const,
        workId: request.workId,
        status: "COMPLETED" as const,
        iterations: [],
        finalResponse: null,
      };
    });

    const activation = new CouncilAutonomousActivation(
      intentSource,
      new CouncilWorkLifecycleRuntime(),
      { invoke } as never,
    );

    const first = activation.activateNext();
    const concurrent = activation.activateNext();

    await Promise.resolve();
    await Promise.resolve();

    expect(invoke).toHaveBeenCalledTimes(1);
    expect(intentSource.size()).toBe(1);
    expect(maxActiveExecutions).toBe(1);

    releaseFirst();

    const [firstResult, concurrentResult] = await Promise.all([
      first,
      concurrent,
    ]);

    expect(firstResult).toEqual(concurrentResult);
    expect(firstResult.result?.workId).toBe("CONCURRENT-001");

    const next = await activation.activateNext();

    expect(next.result?.workId).toBe("CONCURRENT-002");
    expect(invoke).toHaveBeenCalledTimes(2);
    expect(maxActiveExecutions).toBe(1);
    expect(intentSource.size()).toBe(0);
  });
  it("serializes two runtime instances that share the same activation and queue", async () => {
    const { CouncilAutonomousWorkRuntime } = await import("../CouncilAutonomousWorkRuntime");
    const intentSource = new CouncilWorkIntentQueue();
    let releaseWork!: () => void;
    const workGate = new Promise<void>((resolve) => {
      releaseWork = resolve;
    });
    const invoke = vi.fn(async (request: { workId: string }) => {
      await workGate;
      return {
        kind: "COUNCIL_WORK" as const,
        workId: request.workId,
        status: "COMPLETED" as const,
        iterations: [],
        finalResponse: null,
      };
    });
    const activation = new CouncilAutonomousActivation(
      intentSource,
      new CouncilWorkLifecycleRuntime(),
      { invoke } as never,
    );
    const runtimeA = new CouncilAutonomousWorkRuntime({ intentSource, activation });
    const runtimeB = new CouncilAutonomousWorkRuntime({ intentSource, activation });

    runtimeA.start();
    runtimeB.start();
    intentSource.publish(createIntent("SHARED-RUNTIME-001"));

    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();

    expect(invoke).toHaveBeenCalledTimes(1);
    expect(intentSource.size()).toBe(0);

    releaseWork();
    await Promise.resolve();
    await Promise.resolve();
    await Promise.all([runtimeA.stopAndDrain(), runtimeB.stopAndDrain()]);

    expect(invoke).toHaveBeenCalledTimes(1);
  });

});
