import {
  COUNCIL_KNOWLEDGE_DECISION_CONTEXT_KIND,
} from "./CouncilKnowledgeDecisionContextContract";


export const COUNCIL_KNOWLEDGE_DECISION_CONTEXT_PROVENANCE_KIND =
  "COUNCIL_KNOWLEDGE_DECISION_CONTEXT_PROVENANCE";


export interface CouncilKnowledgeDecisionContextProvenanceRequest {

  readonly requester:
    string;

  readonly query:
    string;

  readonly securityContext:
    import("../../../security/context/SecurityContextTypes")
      .SecurityContext;

}


export interface CouncilKnowledgeDecisionContextProvenance {

  readonly kind:
    typeof COUNCIL_KNOWLEDGE_DECISION_CONTEXT_PROVENANCE_KIND;

  readonly requester:
    string;

  readonly query:
    string;

  readonly contextKind:
    typeof COUNCIL_KNOWLEDGE_DECISION_CONTEXT_KIND;

  readonly found:
    boolean;

  readonly decisionReady:
    false;

  readonly nodesProjected:
    number;

  readonly relationsProjected:
    number;

  readonly sources:
    readonly string[];

  readonly createdAt:
    string;

}