import { describe, expect, it } from "vitest";

import { bindThanhDienCivilizationAwarenessSurface } from "../ThanhDienCivilizationAwarenessSurfaceAdapter";

describe("ThanhDien Civilization Awareness Projection", () => {
  it("should project civilization awareness surface", () => {
    const result = bindThanhDienCivilizationAwarenessSurface({
      identityId: "thanh-dien",

      awarenessDomain: "civilization-awareness",

      collectiveIntelligenceLevel: 0.95,

      awarenessSignals: ["collective-memory", "intelligence-resonance"],

      sourceNodes: ["agent-001", "agent-002"],

      evidenceReferences: ["evidence-004"],

      createdAt: new Date().toISOString(),
    });

    expect(result.identityId).toBe("thanh-dien");

    expect(result.active).toBe(true);

    expect(result.signalCount).toBe(2);

    expect(result.evidenceReferences).toContain(
      "civilization-awareness-surface-binding",
    );
  });
});
