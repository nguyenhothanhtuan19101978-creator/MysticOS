import {
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import { queryBus } from "../../../../communication";

import {
  CouncilKnowledgeGraph,
} from "../../graph/CouncilKnowledgeGraph";

import {
  CouncilKnowledgeGraphLiveBridge,
} from "../CouncilKnowledgeGraphLiveBridge";

import {
  COUNCIL_KNOWLEDGE_QUERY,
} from "../CouncilKnowledgeGraphBridgeContract";
import type {
  CouncilKnowledgeGraphBridgeResponse,
} from "../CouncilKnowledgeGraphBridgeContract";
describe(
  "Council Knowledge Graph Live Bridge",
  () => {
    let graph: CouncilKnowledgeGraph;

    beforeEach(() => {
      graph =
        new CouncilKnowledgeGraph();

      graph.addNode({
        id: "decision:001",
        kind: "decision",
        label: "Evidence pipeline verified",
      });

      graph.addNode({
        id: "evidence:001",
        kind: "evidence",
        label:
          "src/core/bicanh/evidence/",
      });

      graph.addRelation({
        from: "decision:001",
        to: "evidence:001",
        kind: "SUPPORTED_BY",
      });

      new CouncilKnowledgeGraphLiveBridge(
        graph,
      ).register();
    });

    it(
      "answers through the existing query bus",
      () => {
        const result =
          queryBus.execute<CouncilKnowledgeGraphBridgeResponse>({
            name:
              COUNCIL_KNOWLEDGE_QUERY,

            payload: {
              requester: "COUNCIL",
              query: "Evidence",
            },
          });

        expect(result.found)
          .toBe(true);

        expect(
          result.nodes.length,
        ).toBeGreaterThan(0);

        expect(
          result.relations.some(
            (relation) =>
              relation.kind ===
              "SUPPORTED_BY",
          ),
        ).toBe(true);
      },
    );
  },
);