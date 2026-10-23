import type {
  CouncilDecisionMemoryRecord,
} from "../memory/CouncilDecisionMemoryContract";

import {
  CouncilKnowledgeGraph,
} from "./CouncilKnowledgeGraph";

export class CouncilKnowledgeGraphBuilder {
  build(
    records: readonly CouncilDecisionMemoryRecord[],
  ): CouncilKnowledgeGraph {
    const graph = new CouncilKnowledgeGraph();

    for (const record of records) {
      const memberId = `member:${record.memberId}`;
      const questionId = `question:${record.id}`;
      const decisionId = `decision:${record.id}`;

      graph.addNode({
        id: memberId,
        kind: "member",
        label: record.memberId,
      });

      graph.addNode({
        id: questionId,
        kind: "question",
        label: record.question,
      });

      graph.addNode({
        id: decisionId,
        kind: "decision",
        label: record.answer,
      });

      graph.addRelation({
        from: memberId,
        to: questionId,
        kind: "ASKED",
      });

      graph.addRelation({
        from: questionId,
        to: decisionId,
        kind: "ANSWERED_BY",
      });

      for (const evidence of record.evidence) {
        const evidenceId =
          `evidence:${record.id}:${evidence}`;

        graph.addNode({
          id: evidenceId,
          kind: "evidence",
          label: evidence,
        });

        graph.addRelation({
          from: decisionId,
          to: evidenceId,
          kind: "SUPPORTED_BY",
        });
      }
    }

    return graph;
  }
}