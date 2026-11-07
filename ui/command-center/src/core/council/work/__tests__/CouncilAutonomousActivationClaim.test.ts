import { afterEach, describe, expect, it, vi } from "vitest";
import { CouncilAutonomousActivation } from "../CouncilAutonomousActivation";
import { CouncilWorkIntentQueue } from "../CouncilWorkIntentSource";
import { CouncilWorkLifecycleRuntime } from "../CouncilWorkLifecycleRuntime";
import { securityContextManager } from "../../../security/context/SecurityContextManager";
import { createTestSecurityContext } from "../../../security/context/__tests__/createTestSecurityContext";

const completedResult = (workId: string) => ({
  kind: "COUNCIL_WORK" as const,
  workId,
  status: "COMPLETED" as const,
  iterations: [],
  finalResponse: null,
});

describe("CouncilAutonomousActivation claim lifecycle", () => {
  afterEach(() => {
    securityContextManager.clearContext();
    vi.unstubAllGlobals();
  });

  it("acknowledges a claimed intent only after successful Council work", async () => {
    vi.stubGlobal("crypto", {
      randomUUID: vi.fn()
        .mockReturnValueOnce("activation-owner")
        .mockReturnValueOnce("claim-token"),
    });
    securityContextManager.setContext(createTestSecurityContext());

    const queue = new CouncilWorkIntentQueue();
    const workId = "claim-activation-success";
    queue.publish({
      intentId: workId,
      requester: "CLAIM-ACTIVATION-TEST",
      objective: "Verify claimed Council activation",
      question: "Is the intent acknowledged after successful work?",
      checkpoint: workId,
    });

    const workLoop = {
      invoke: vi.fn(async () => completedResult(workId)),
    };
    const activation = new CouncilAutonomousActivation(
      queue,
      new CouncilWorkLifecycleRuntime(),
      workLoop as never,
    );

    const result = await activation.activateNext();

    expect(result.activated).toBe(true);
    expect(result.result?.status).toBe("COMPLETED");
    expect(workLoop.invoke).toHaveBeenCalledTimes(1);
    expect(queue.size()).toBe(0);
  });

  it("releases a failed intent and reopens its blocked lifecycle on retry", async () => {
    vi.stubGlobal("crypto", {
      randomUUID: vi.fn()
        .mockReturnValueOnce("activation-owner")
        .mockReturnValueOnce("claim-token-first")
        .mockReturnValueOnce("claim-token-second"),
    });
    securityContextManager.setContext(createTestSecurityContext());

    const queue = new CouncilWorkIntentQueue();
    const workId = "claim-activation-retry";
    queue.publish({
      intentId: workId,
      requester: "CLAIM-ACTIVATION-TEST",
      objective: "Verify retry after transient failure",
      question: "Does a failed claim return to pending?",
      checkpoint: workId,
    });

    const workLoop = {
      invoke: vi.fn()
        .mockRejectedValueOnce(new Error("temporary work-loop failure"))
        .mockResolvedValueOnce(completedResult(workId)),
    };
    const lifecycle = new CouncilWorkLifecycleRuntime();
    const activation = new CouncilAutonomousActivation(
      queue,
      lifecycle,
      workLoop as never,
    );

    await expect(activation.activateNext()).rejects.toThrow("temporary work-loop failure");
    expect(queue.size()).toBe(1);
    expect(lifecycle.get(workId)?.state).toBe("BLOCKED");

    const retry = await activation.activateNext();
    expect(retry.activated).toBe(true);
    expect(retry.result?.status).toBe("COMPLETED");
    expect(lifecycle.get(workId)?.state).toBe("COMPLETED");
    expect(queue.size()).toBe(0);
    expect(workLoop.invoke).toHaveBeenCalledTimes(2);
  });
});
