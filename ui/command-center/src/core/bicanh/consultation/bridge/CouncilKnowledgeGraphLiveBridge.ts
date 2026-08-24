import { queryBus } from "../../../communication";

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
    graph: CouncilKnowledgeGraph,
  ) {
    this.service =
      new CouncilKnowledgeGraphQueryService(
        graph,
      );
  }

  register(): void {
    queryBus.register(
      COUNCIL_KNOWLEDGE_QUERY,
      (payload) => {
        const request =
          payload as CouncilKnowledgeGraphBridgeRequest;

        return this.service.query({
          requester: request.requester,
          query: request.query,
        });
      },
    );
  }

  query(
    request: CouncilKnowledgeGraphBridgeRequest,
  ): CouncilKnowledgeGraphBridgeResponse {
    return this.service.query(request);
  }
}