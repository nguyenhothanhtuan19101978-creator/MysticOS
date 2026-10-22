import { describe, expect, it } from "vitest";

import { evolveThanhDienConsciousnessFeedback } from "../ThanhDienConsciousnessFeedbackEngine";

describe("ThanhDien Consciousness Feedback", () => {
  it("should evolve observation signal into consciousness feedback", () => {
    const result = evolveThanhDienConsciousnessFeedback({
      identityId: "thanh-dien",

      presenceMode: "active",

      activityLevel: 0.8,

      contextSignals: ["command-center"],

      evidenceReferences: ["avatar-surface"],

      createdAt: new Date().toISOString(),
    });

    expect(result.identityId).toBe("thanh-dien");

    expect(result.awarenessLevel).toBe(0.8);

    expect(result.evidenceReferences).toContain("consciousness-feedback-loop");
  });
});
