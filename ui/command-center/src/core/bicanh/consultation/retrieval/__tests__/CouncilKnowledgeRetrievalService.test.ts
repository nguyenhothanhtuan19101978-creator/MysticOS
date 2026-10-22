import { describe, expect, it } from "vitest";

import { CouncilKnowledgeIndex } from "../CouncilKnowledgeIndex";

import { CouncilKnowledgeRetrievalService } from "../CouncilKnowledgeRetrievalService";

describe("Council Knowledge Retrieval", () => {
  it("retrieves previous verified decision", () => {
    const index = new CouncilKnowledgeIndex();

    index.add({
      id: "decision-001",

      memberId: "MEMBER-A",

      question: "Evidence nằm ở đâu?",

      answer: "Evidence pipeline",

      evidence: ["src/core/bicanh/evidence/"],

      status: "VERIFIED",

      createdAt: new Date().toISOString(),
    });

    const service = new CouncilKnowledgeRetrievalService(index);

    const result = service.retrieve({
      requester: "COUNCIL",

      query: "Evidence",

      type: "EVIDENCE",
    });

    expect(result.found).toBe(true);

    expect(result.matches.length).toBe(1);
  });
});
