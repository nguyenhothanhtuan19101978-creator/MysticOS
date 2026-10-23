import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";

import type {
  SecurityEnforcementResult,
} from "../../../security/enforcement/SecurityEnforcementTypes";

import type {
  CouncilKnowledgeNodeKind,
  CouncilKnowledgeRelationKind,
} from "../graph/CouncilKnowledgeGraphContract";


export const COUNCIL_KNOWLEDGE_QUERY =
  "bicanh.council.knowledge.query";


export interface CouncilKnowledgeGraphBridgeRequest {

  readonly requester:
    string;

  readonly query:
    string;

  readonly securityContext:
    SecurityContext | null;

}


export interface CouncilKnowledgeGraphBridgeResponse {

  readonly found:
    boolean;

  readonly nodes:
    readonly {
      readonly id:
        string;

      readonly kind:
        CouncilKnowledgeNodeKind;

      readonly label:
        string;
    }[];

  readonly relations:
    readonly {
      readonly from:
        string;

      readonly to:
        string;

      readonly kind:
        CouncilKnowledgeRelationKind;
    }[];

  readonly queriedAt:
    string;

  readonly security:
    SecurityEnforcementResult;

}