import {
  describe,
  expect,
  it,
} from "vitest";

import {
  queryBus,
} from "../../../../communication";

import {
  CouncilDecisionMemoryStore,
} from "../../memory/CouncilDecisionMemoryStore";

import {
  CouncilKnowledgeGraphRuntime,
} from "../CouncilKnowledgeGraphRuntime";

import {
  COUNCIL_KNOWLEDGE_QUERY,
} from "../../bridge/CouncilKnowledgeGraphBridgeContract";

import type {
  CouncilKnowledgeGraphBridgeResponse,
} from "../../bridge/CouncilKnowledgeGraphBridgeContract";

describe(
  "Council Knowledge Graph Runtime",
  () => {
    it(
      "builds live graph from decision memory",
      () => {
        const memory =
          new CouncilDecisionMemoryStore();

        memory.save({
          id: "decision-008",
          memberId: "COUNCIL_MEMBER_A",
          question: "Evidence nằm ở đâu?",
          answer:
            "Bí Cảnh evidence pipeline",
          evidence: [
            "src/core/bicanh/evidence/",
          ],
          status: "VERIFIED",
          createdAt:
            new Date().toISOString(),
        });

        const runtime =
          new CouncilKnowledgeGraphRuntime(
            memory,
          );

        const graph =
          runtime.start();

        expect(
          graph.snapshot().nodes.length,
        ).toBeGreaterThan(0);

        const result =
          queryBus.execute<CouncilKnowledgeGraphBridgeResponse>({
            name:
              COUNCIL_KNOWLEDGE_QUERY,

            payload: {
              requester: "COUNCIL",
              query: "Evidence",
            },
          });

        expect(result).toBeDefined();

        expect(
          result.found,
        ).toBe(true);
      },
    );

    it(
      "refreshes graph from updated decision memory",
      () => {
        const memory =
          new CouncilDecisionMemoryStore();

        const runtime =
          new CouncilKnowledgeGraphRuntime(
            memory,
          );

        runtime.start();

        memory.save({
          id: "decision-refresh-001",
          memberId: "COUNCIL_MEMBER_B",
          question:
            "Runtime evidence ở đâu?",
          answer:
            "Bí Cảnh runtime evidence",
          evidence: [
            "src/core/bicanh/evidence/runtime/",
          ],
          status: "VERIFIED",
          createdAt:
            new Date().toISOString(),
        });

        const graph =
          runtime.refresh();

        expect(
          graph.snapshot().nodes.some(
            (node) =>
              node.label.includes(
                "Runtime evidence",
              ),
          ),
        ).toBe(true);
      },
    );
  },
);