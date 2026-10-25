import { describe, expect, it } from "vitest";

import { RealityMemoryEvolutionFeedbackRuntime } from "../../../src/ui/mystic-space/render3d/reality-memory/feedback/RealityMemoryEvolutionFeedbackRuntime";

describe("Reality Memory Evolution Feedback", () => {
  it("creates evolution feedback signal", () => {
    const runtime = new RealityMemoryEvolutionFeedbackRuntime();

    const result = runtime.evaluate({
      memoryInfluence: 0.8,

      worldAwareness: 0.7,

      continuity: 0.9,
    });

    expect(result.evolutionSignal).toBeCloseTo(0.8);
  });
});
