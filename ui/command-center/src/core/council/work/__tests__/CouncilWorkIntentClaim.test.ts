import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CouncilWorkIntentQueue,
  type CouncilWorkIntent,
} from "../CouncilWorkIntentSource";

const intent = (intentId: string): CouncilWorkIntent => ({
  intentId,
  requester: "COUNCIL-CLAIM-TEST",
  objective: "Verify durable-queue claim semantics",
  question: "Can one worker own an intent at a time?",
  checkpoint: `CHECKPOINT-${intentId}`,
});

describe("CouncilWorkIntentQueue claim contract", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("allows only one live claim for a single intent across claim owners", async () => {
    vi.stubGlobal("crypto", {
      randomUUID: vi.fn()
        .mockReturnValueOnce("claim-token-a")
        .mockReturnValueOnce("claim-token-b"),
    });

    const queue = new CouncilWorkIntentQueue();
    queue.publish(intent("intent-one"));

    const first = await queue.claimNext("worker-a", 60_000);
    const second = await queue.claimNext("worker-b", 60_000);

    expect(first).toEqual({
      intent: intent("intent-one"),
      ownerId: "worker-a",
      claimToken: "claim-token-a",
      fencingGeneration: 1,
    });
    expect(second).toBeNull();
    expect(queue.size()).toBe(1);
  });

  it("reclaims an expired lease and fences the stale owner", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000);
    vi.stubGlobal("crypto", {
      randomUUID: vi.fn()
        .mockReturnValueOnce("stale-token")
        .mockReturnValueOnce("fresh-token"),
    });

    const queue = new CouncilWorkIntentQueue();
    queue.publish(intent("intent-reclaim"));

    const stale = await queue.claimNext("worker-old", 100);
    expect(stale).not.toBeNull();

    vi.setSystemTime(1_101);
    const fresh = await queue.claimNext("worker-new", 100);

    expect(fresh?.claimToken).toBe("fresh-token");
    expect(await queue.acknowledge(stale!)).toBe(false);
    expect(await queue.release(stale!)).toBe(false);
    expect(await queue.acknowledge(fresh!)).toBe(true);
    expect(queue.size()).toBe(0);
  });

  it("releases a live claim back to the queue without changing its identity", async () => {
    vi.stubGlobal("crypto", {
      randomUUID: vi.fn().mockReturnValue("release-token"),
    });

    const queue = new CouncilWorkIntentQueue();
    queue.publish(intent("intent-release"));

    const claim = await queue.claimNext("worker-a", 60_000);
    expect(claim).not.toBeNull();
    expect(await queue.release(claim!)).toBe(true);

    const retry = await queue.claimNext("worker-b", 60_000);
    expect(retry?.intent.intentId).toBe("intent-release");
    expect(retry?.ownerId).toBe("worker-b");
  });

  it("acknowledges a claim once and rejects stale duplicate acknowledgement", async () => {
    vi.stubGlobal("crypto", {
      randomUUID: vi.fn().mockReturnValue("ack-token"),
    });

    const queue = new CouncilWorkIntentQueue();
    queue.publish(intent("intent-ack"));

    const claim = await queue.claimNext("worker-a", 60_000);
    expect(claim).not.toBeNull();
    expect(await queue.acknowledge(claim!)).toBe(true);
    expect(await queue.acknowledge(claim!)).toBe(false);
    expect(queue.size()).toBe(0);
  });
});
