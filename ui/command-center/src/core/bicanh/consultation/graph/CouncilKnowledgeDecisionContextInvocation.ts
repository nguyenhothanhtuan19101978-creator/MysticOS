import {
  queryBus,
} from "../../../communication";

import type {
  CouncilKnowledgeGraphBridgeResponse,
} from "../bridge/CouncilKnowledgeGraphBridgeContract";

import {
  COUNCIL_KNOWLEDGE_QUERY,
} from "../bridge/CouncilKnowledgeGraphBridgeContract";

import type {
  CouncilKnowledgeDecisionContextRequest,
  CouncilKnowledgeDecisionContextResponse,
} from "./CouncilKnowledgeDecisionContextContract";

import {
  CouncilKnowledgeDecisionContextProjector,
} from "./CouncilKnowledgeDecisionContextProjector";


export class CouncilKnowledgeDecisionContextInvocation {

  private readonly projector =
    new CouncilKnowledgeDecisionContextProjector();


  invoke(
    request:
      CouncilKnowledgeDecisionContextRequest,
  ):
    CouncilKnowledgeDecisionContextResponse {

    const result =
      queryBus.execute<
        CouncilKnowledgeGraphBridgeResponse
      >({

        name:
          COUNCIL_KNOWLEDGE_QUERY,

        payload: {

          requester:
            request.requester,

          query:
            request.query,

          securityContext:
            request.securityContext,

        },

      });


    /*
     * ============================================================
     * GOVERNED QUERY
     *
     * Security is enforced by CouncilKnowledgeGraphLiveBridge.
     * This invocation never bypasses that bridge.
     * ============================================================
     */

    return {

      context:
        this.projector.project(

          request.requester,

          request.query,

          result,

        ),

    };

  }

}
