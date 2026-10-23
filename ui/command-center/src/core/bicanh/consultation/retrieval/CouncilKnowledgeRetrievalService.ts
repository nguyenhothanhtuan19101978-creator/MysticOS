import type {
  CouncilKnowledgeQuery,
  CouncilKnowledgeResult,
} from "./CouncilKnowledgeQueryContract";

import {
  CouncilKnowledgeIndex,
} from "./CouncilKnowledgeIndex";

export class CouncilKnowledgeRetrievalService {
  private readonly index: CouncilKnowledgeIndex;

  constructor(
    index: CouncilKnowledgeIndex,
  ) {
    this.index = index;
  }

  retrieve(
    query: CouncilKnowledgeQuery,
  ): CouncilKnowledgeResult {
    const matches =
      this.index.search(
        query.query,
      );

    return {
      found:
        matches.length > 0,

      matches:
        matches.map(
          (item) => ({
            question:
              item.question,

            answer:
              item.answer,

            evidence:
              item.evidence,

            status:
              item.status,
          }),
        ),

      createdAt:
        new Date().toISOString(),
    };
  }
}