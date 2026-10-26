import {
  queryBus,
} from "../../../communication";

import {
  securityEnforcementChain,
} from "../../../security/enforcement/SecurityEnforcementChain.js";

import {
  COUNCIL_KNOWLEDGE_QUERY,
  type CouncilKnowledgeGraphBridgeRequest,
  type CouncilKnowledgeGraphBridgeResponse,
} from "./CouncilKnowledgeGraphBridgeContract";

import {
  CouncilKnowledgeGraph,
} from "../graph/CouncilKnowledgeGraph";

import {
  CouncilKnowledgeGraphQueryService,
} from "../graph/CouncilKnowledgeGraphQueryService";


export class CouncilKnowledgeGraphLiveBridge {

  private readonly service:
    CouncilKnowledgeGraphQueryService;


  constructor(
    graph:
      CouncilKnowledgeGraph,
  ) {

    this.service =
      new CouncilKnowledgeGraphQueryService(
        graph,
      );

  }
  updateGraph(
    graph:
      CouncilKnowledgeGraph,
  ): void {

    this.service.updateGraph(
      graph,
    );

  }

  register(): void {

    queryBus.register(
      COUNCIL_KNOWLEDGE_QUERY,
      (payload) => {

        const request =
          payload as CouncilKnowledgeGraphBridgeRequest;

        return this.query(
          request,
        );

      },
    );

  }


  query(
    request:
      CouncilKnowledgeGraphBridgeRequest,
  ):
    CouncilKnowledgeGraphBridgeResponse {

    const security =
      securityEnforcementChain.enforce({

        context:
          request.securityContext,

        capability:
          "KNOWLEDGE_READ",

        resource:
          "bicanh.knowledge",

      });


    /*
     * ============================================================
     * DENIED
     *
     * Knowledge Graph must never be queried when the caller
     * does not hold KNOWLEDGE_READ.
     * ============================================================
     */

    if (!security.allowed) {

      return {

        found:
          false,

        nodes:
          [],

        relations:
          [],

        queriedAt:
          new Date().toISOString(),

        security,

      };

    }


    /*
     * ============================================================
     * ACCEPTED
     *
     * Only the governed bridge may reach the query service.
     * ============================================================
     */

    const result =
      this.service.query({

        requester:
          request.requester,

        query:
          request.query,

      });


    return {

      ...result,

      security,

    };

  }

}
