import type {
  CouncilKnowledgeNode,
  CouncilKnowledgeRelation,
} from "./CouncilKnowledgeGraphContract";

import type {
  SecurityEnforcementResult,
} from "../../../security/enforcement/SecurityEnforcementTypes";


export const COUNCIL_KNOWLEDGE_DECISION_CONTEXT_KIND =
  "COUNCIL_KNOWLEDGE_GRAPH_DECISION_CONTEXT";


export interface CouncilKnowledgeDecisionContextRequest {

  readonly requester:
    string;

  readonly query:
    string;

  readonly securityContext:
    import("../../../security/context/SecurityContextTypes").SecurityContext | null;

}


export interface CouncilKnowledgeDecisionContext {

  readonly kind:
    typeof COUNCIL_KNOWLEDGE_DECISION_CONTEXT_KIND;

  readonly requester:
    string;

  readonly query:
    string;

  readonly found:
    boolean;

  readonly nodes:
    readonly CouncilKnowledgeNode[];

  readonly relations:
    readonly CouncilKnowledgeRelation[];

  readonly queriedAt:
    string;

  readonly decisionReady:
    false;

  readonly security:
    SecurityEnforcementResult;

  readonly createdAt:
    string;

}


export interface CouncilKnowledgeDecisionContextResponse {

  readonly context:
    CouncilKnowledgeDecisionContext;

}
