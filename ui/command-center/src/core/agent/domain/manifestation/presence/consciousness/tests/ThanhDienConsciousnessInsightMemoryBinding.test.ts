import { describe, expect, it } from "vitest";

import { bindThanhDienConsciousnessInsightMemory } from "../ThanhDienConsciousnessInsightMemoryAdapter";

describe("ThanhDien Consciousness Insight Memory Binding", () => {
  it("should bind consciousness feedback into memory evidence", () => {
    const result = bindThanhDienConsciousnessInsightMemory({
      identityId: "thanh-dien",

      awarenessLevel: 0.75,

      resonanceState: "active",

      evidenceReferences: ["consciousness-feedback"],

      createdAt: "2026-08-12T10:00:00Z",
    });

    expect(result.identityId).toBe("thanh-dien");

    expect(result.memoryType).toBe("consciousness-insight");

    expect(result.evidenceReferences).toContain("memory-binding");
  });
});
