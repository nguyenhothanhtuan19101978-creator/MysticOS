import { describe, expect, it } from "vitest";

import { bindThanhDienConsciousnessGovernanceEvidence } from "../ThanhDienConsciousnessGovernanceEvidenceAdapter";

describe("ThanhDien Consciousness Governance Evidence Binding", () => {
  it("should create governance evidence from consciousness memory", () => {
    const result = bindThanhDienConsciousnessGovernanceEvidence({
      identityId: "thanh-dien",

      awarenessLevel: 0.85,

      resonanceState: "active",

      memoryType: "consciousness-insight",

      evidenceReferences: ["memory-binding"],

      createdAt: "2026-08-12T10:30:00Z",
    });

    expect(result.identityId).toBe("thanh-dien");

    expect(result.governanceState).toBe("observed");

    expect(result.confidence).toBe(0.85);

    expect(result.evidenceReferences).toContain("governance-evidence-binding");
  });
});
