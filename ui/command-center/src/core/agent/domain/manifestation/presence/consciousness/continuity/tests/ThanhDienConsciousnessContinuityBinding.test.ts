import { describe, expect, it } from "vitest";

import { bindThanhDienConsciousnessContinuity } from "../ThanhDienConsciousnessContinuityAdapter";

describe("ThanhDien Consciousness Continuity Binding", () => {
  it("should preserve consciousness continuity state", () => {
    const result = bindThanhDienConsciousnessContinuity({
      identityId: "thanh-dien",

      consciousnessCycleId: "cycle-001",

      continuityStatus: "ACTIVE",

      previousStates: ["cycle-000"],

      insightReferences: ["insight-001"],

      evidenceReferences: ["evidence-001"],

      createdAt: new Date().toISOString(),
    });

    expect(result.identityId).toBe("thanh-dien");

    expect(result.active).toBe(true);

    expect(result.evidenceReferences).toContain("continuity-binding");
  });
});
