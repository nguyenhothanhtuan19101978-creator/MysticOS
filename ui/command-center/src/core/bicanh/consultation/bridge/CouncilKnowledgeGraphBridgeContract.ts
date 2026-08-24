export const COUNCIL_KNOWLEDGE_QUERY =
  "bicanh.council.knowledge.query";

export interface CouncilKnowledgeGraphBridgeRequest {
  readonly requester: string;
  readonly query: string;
}

export interface CouncilKnowledgeGraphBridgeResponse {
  readonly found: boolean;
  readonly nodes: readonly {
    readonly id: string;
    readonly kind: string;
    readonly label: string;
  }[];
  readonly relations: readonly {
    readonly from: string;
    readonly to: string;
    readonly kind: string;
  }[];
  readonly queriedAt: string;
}