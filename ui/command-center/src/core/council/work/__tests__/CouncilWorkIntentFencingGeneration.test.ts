import { afterEach, describe, expect, it, vi } from "vitest";
import { CouncilWorkIntentQueue } from "../CouncilWorkIntentSource";

describe("CouncilWorkIntentQueue fencing generation", () => {
  afterEach(() => vi.restoreAllMocks());

  it("rejects an expired worker after the same intent is reclaimed with a newer generation", async () => {
    let now = 1_000;
    vi.spyOn(Date, "now").mockImplementation(() => now);
    const queue = new CouncilWorkIntentQueue();
    const intent = {
      intentId: "FENCING-GENERATION-001",
      requester: "COUNCIL-TEST",
      objective: "Verify monotonically increasing claim generations",
      question: "Can a stale claim mutate a reclaimed intent?",
      checkpoint: "FENCING-GENERATION-001",
    };
    queue.publish(intent);

    const workerA = await queue.claimNext("worker-a", 50);
    expect(workerA?.fencingGeneration).toBe(1);

    now += 51;
    const workerB = await queue.claimNext("worker-b", 50);
    expect(workerB?.fencingGeneration).toBe(2);

    await expect(queue.renew(workerA!, 50)).resolves.toBe(false);
    await expect(queue.release(workerA!)).resolves.toBe(false);
    await expect(queue.acknowledge(workerA!)).resolves.toBe(false);
    await expect(queue.acknowledge(workerB!)).resolves.toBe(true);
  });
});
