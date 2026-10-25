import { describe, expect, it } from "vitest";

import { CivilizationEvidenceIntelligenceRuntime } from "../../../src/ui/mystic-space/render3d/civilization-autonomous/evidence/runtime/CivilizationEvidenceIntelligenceRuntime";

describe("Autonomous Civilization Evidence Intelligence", () => {
  it("calculates evidence confidence", () => {
    const runtime = new CivilizationEvidenceIntelligenceRuntime();

    const result = runtime.evaluate({
      decision: 0.8,

      memory: 0.9,

      governance: 0.8,

      evolution: 0.7,
    });

    expect(result.confidenceScore).toBeCloseTo(0.8);
  });
});
