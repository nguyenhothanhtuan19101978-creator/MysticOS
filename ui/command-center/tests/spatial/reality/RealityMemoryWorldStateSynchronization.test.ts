import { describe, expect, it } from "vitest";

import { RealityMemorySynchronizationRuntime } from "../../../src/ui/mystic-space/render3d/reality-memory/synchronization/RealityMemorySynchronizationRuntime";

describe("Reality Memory World State Synchronization", () => {
  it("syncs memory into world state", () => {
    const runtime = new RealityMemorySynchronizationRuntime();

    const state = runtime.synchronize({
      continuityScore: 0.8,

      memoryResonance: 0.7,

      historicalMemory: 0.6,

      experienceMemory: 0.8,

      spatialMemory: 0.9,
    });

    expect(state.worldAwareness).toBeCloseTo(0.85);
  });
});
