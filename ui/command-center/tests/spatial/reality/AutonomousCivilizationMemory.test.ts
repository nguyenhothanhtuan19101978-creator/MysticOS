import { describe, expect, it } from "vitest";

import { CivilizationMemoryContinuityRuntime } from "../../../src/ui/mystic-space/render3d/civilization-autonomous/memory/runtime/CivilizationMemoryContinuityRuntime";

describe("Autonomous Civilization Memory Continuity", () => {
  it("binds civilization memory", () => {
    const runtime = new CivilizationMemoryContinuityRuntime();

    const result = runtime.project({
      historicalMemory: 0.8,

      experienceMemory: 0.7,

      knowledgeContinuity: 0.9,
    });

    expect(result.memoryStability).toBeCloseTo(0.8);
  });
});
