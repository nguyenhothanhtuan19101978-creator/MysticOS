import type {
  CouncilKnowledgeGraphBridgeResponse,
} from "../bridge/CouncilKnowledgeGraphBridgeContract";

import type {
  CouncilKnowledgeDecisionContext,
} from "./CouncilKnowledgeDecisionContextContract";

import {
  COUNCIL_KNOWLEDGE_DECISION_CONTEXT_KIND,
} from "./CouncilKnowledgeDecisionContextContract";


export class CouncilKnowledgeDecisionContextProjector {

  project(
    requester: string,
    query: string,
    result: CouncilKnowledgeGraphBridgeResponse,
  ):
    CouncilKnowledgeDecisionContext {

    return {

      kind:
        COUNCIL_KNOWLEDGE_DECISION_CONTEXT_KIND,

      requester,

      query,

      found:
        result.found,

      nodes:
        result.nodes,

      relations:
        result.relations,

      queriedAt:
        result.queriedAt,

      decisionReady:
        false,

      security:
        result.security,

      createdAt:
        new Date().toISOString(),

    };

  }

}
