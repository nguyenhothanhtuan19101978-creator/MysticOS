import {
  queryBus,
} from "../../../communication";

import type {
  CouncilKnowledgeDecisionContextResponse,
} from "./CouncilKnowledgeDecisionContextContract";

import type {
  CouncilKnowledgeDecisionContextProvenance,
  CouncilKnowledgeDecisionContextProvenanceRequest,
} from "./CouncilKnowledgeDecisionContextProvenanceContract";


export class CouncilKnowledgeDecisionContextProvenanceInvocation {

  async invoke(
    request:
      CouncilKnowledgeDecisionContextProvenanceRequest,
  ):
    Promise<CouncilKnowledgeDecisionContextProvenance> {


    const context =
      await queryBus.executeAsync<CouncilKnowledgeDecisionContextResponse>({
        name:
          "GET_BICANH_KNOWLEDGE_DECISION_CONTEXT",

        payload: {

          requester:
            request.requester,

          query:
            request.query,

          securityContext:
            request.securityContext,

        },

      });


    if (!context) {
      throw new Error(
        "Council Knowledge Decision Context Provenance requires Decision Context",
      );
    }


    return {

      kind:
        "COUNCIL_KNOWLEDGE_DECISION_CONTEXT_PROVENANCE",

      requester:
        request.requester,

      query:
        request.query,

      contextKind:
        context.context.kind,

      found:
        context.context.found,

      decisionReady:
        false,

      nodesProjected:
        context.context.nodes.length,

      relationsProjected:
        context.context.relations.length,

      sources: [

        "GET_BICANH_KNOWLEDGE_DECISION_CONTEXT",

        "CouncilKnowledgeGraph",

        "CouncilDecisionMemoryStore",

      ],

      createdAt:
        new Date().toISOString(),

    };

  }

}