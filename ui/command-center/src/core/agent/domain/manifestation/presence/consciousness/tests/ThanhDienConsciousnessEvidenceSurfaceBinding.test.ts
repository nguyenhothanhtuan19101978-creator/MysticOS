import { describe, expect, it } from "vitest";

import { bindThanhDienConsciousnessEvidenceSurface } from "../ThanhDienConsciousnessEvidenceSurfaceAdapter";

describe("ThanhDien Consciousness Evidence Surface Binding", () => {
  it("should expose governance evidence into intelligence surface", () => {
    const result = bindThanhDienConsciousnessEvidenceSurface({
      identityId: "thanh-dien",

      evidenceType: "consciousness-insight-observation",

      confidence: 0.9,

      governanceState: "observed",

      evidenceReferences: ["governance-binding"],

      createdAt: "2026-08-12T11:00:00Z",
    });

    expect(result.identityId).toBe("thanh-dien");

    expect(result.status).toBe("observed");

    expect(result.confidence).toBe(0.9);

    expect(result.evidenceReferences).toContain(
      "consciousness-evidence-surface",
    );
  });
});
