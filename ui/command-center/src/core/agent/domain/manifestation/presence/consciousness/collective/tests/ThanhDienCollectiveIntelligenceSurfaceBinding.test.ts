import { describe, expect, it } from "vitest";

import { bindThanhDienCollectiveIntelligenceSurface } from "../ThanhDienCollectiveIntelligenceSurfaceAdapter";

describe("ThanhDien Collective Intelligence Surface Binding", () => {
  it("should bind collective intelligence resonance surface", () => {
    const result = bindThanhDienCollectiveIntelligenceSurface({
      identityId: "thanh-dien",

      intelligenceDomain: "civilization-intelligence",

      resonanceLevel: 0.92,

      intelligenceNodes: ["agent-001", "agent-002"],

      memoryReferences: ["civilization-memory-001"],

      evidenceReferences: ["evidence-003"],

      createdAt: new Date().toISOString(),
    });

    expect(result.identityId).toBe("thanh-dien");

    expect(result.active).toBe(true);

    expect(result.nodeCount).toBe(2);

    expect(result.evidenceReferences).toContain(
      "collective-intelligence-surface-binding",
    );
  });
});
