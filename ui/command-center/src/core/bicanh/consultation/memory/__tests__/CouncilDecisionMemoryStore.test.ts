import { describe, expect, it } from "vitest";

import { CouncilDecisionMemoryStore } from "../CouncilDecisionMemoryStore";

describe("Council Decision Memory", () => {
  it("stores verified council decision", () => {
    const store = new CouncilDecisionMemoryStore();

    store.save({
      id: "decision-001",

      memberId: "MEMBER-A",

      question: "Evidence nằm ở đâu?",

      answer: "Trong bicanh evidence pipeline",

      evidence: ["src/core/bicanh/evidence/"],

      status: "VERIFIED",

      createdAt: new Date().toISOString(),
    });

    expect(store.all().length).toBe(1);

    expect(store.all()[0].status).toBe("VERIFIED");
  });
});
