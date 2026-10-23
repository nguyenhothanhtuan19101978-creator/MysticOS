import {
  describe,
  expect,
  it,
} from "vitest";

import {
  CouncilKnowledgeGraphBuilder,
} from "../CouncilKnowledgeGraphBuilder";

import {
  CouncilKnowledgeGraphQueryService,
} from "../CouncilKnowledgeGraphQueryService";

describe(
  "Council Living Knowledge Graph",
  () => {
    it(
      "connects member, question, decision and evidence",
      () => {
        const builder =
          new CouncilKnowledgeGraphBuilder();

        const graph = builder.build([
          {
            id: "decision-001",
            memberId: "MEMBER-A",
            question: "Evidence nằm ở đâu?",
            answer: "Evidence pipeline",
            evidence: [
              "src/core/bicanh/evidence/",
            ],
            status: "VERIFIED",
            createdAt:
              new Date().toISOString(),
          },
        ]);

        const service =
          new CouncilKnowledgeGraphQueryService(
            graph,
          );

        const result = service.query({
          requester: "COUNCIL",
          query: "Evidence",
        });

        expect(result.found).toBe(true);

        expect(
          result.nodes.some(
            (node) => node.kind === "decision",
          ),
        ).toBe(true);

        expect(
          result.nodes.some(
            (node) => node.kind === "evidence",
          ),
        ).toBe(true);

        expect(
          result.relations.some(
            (relation) =>
              relation.kind === "SUPPORTED_BY",
          ),
        ).toBe(true);
      },
    );
  },
);