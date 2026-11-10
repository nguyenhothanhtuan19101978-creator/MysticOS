import { describe, expect, it, vi } from "vitest";
import { ProductionDemandFormationBoundary } from "../ProductionDemandFormationBoundary";
import type { DemandCandidate } from "../DemandCandidate";

const candidate: DemandCandidate = {
  candidateId: "demand-durable-001",
  issue: "queue persistence",
  target: "Council Work",
  provenance: "TEST-PRODUCER",
  evidencePath: "evidence/council-work",
  objective: "Persist a formed production demand",
  question: "Does the producer retry after a persistence failure?",
  checkpoint: "DEMAND-DURABLE-001",
};

describe("ProductionDemandFormationBoundary durable publication", () => {
  it("does not mark a candidate formed when persistence fails, allowing retry", async () => {
    const boundary = new ProductionDemandFormationBoundary();
    const publish = vi.fn()
      .mockRejectedValueOnce(new Error("IndexedDB unavailable"))
      .mockResolvedValueOnce(true);
    const publisher = { publish };

    await expect(
      boundary.submitCandidateAsync(candidate, publisher),
    ).rejects.toThrow("IndexedDB unavailable");

    const retry = await boundary.submitCandidateAsync(candidate, publisher);

    expect(retry.status).toBe("FORM");
    expect(publish).toHaveBeenCalledTimes(2);
  });

  it("suppresses concurrent duplicate publication for the same candidate", async () => {
    const boundary = new ProductionDemandFormationBoundary();
    let resolvePublish: ((value: boolean) => void) | undefined;
    const publish = vi.fn(() => new Promise<boolean>((resolve) => {
      resolvePublish = resolve;
    }));
    const publisher = { publish };

    const first = boundary.submitCandidateAsync(candidate, publisher);
    const second = await boundary.submitCandidateAsync(candidate, publisher);

    expect(second).toEqual({ status: "WAIT", reason: "DUPLICATE_DEMAND" });
    expect(publish).toHaveBeenCalledTimes(1);

    resolvePublish?.(true);
    await expect(first).resolves.toEqual(expect.objectContaining({ status: "FORM" }));
  });
});
