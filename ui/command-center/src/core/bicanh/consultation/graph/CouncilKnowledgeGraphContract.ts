export type CouncilKnowledgeNodeKind =
  | "member"
  | "question"
  | "decision"
  | "evidence"
  | "capability";

export type CouncilKnowledgeRelationKind =
  | "ASKED"
  | "ANSWERED_BY"
  | "SUPPORTED_BY"
  | "VERIFIED_BY"
  | "RELATES_TO";

export interface CouncilKnowledgeNode {
  readonly id: string;
  readonly kind: CouncilKnowledgeNodeKind;
  readonly label: string;
}

export interface CouncilKnowledgeRelation {
  readonly from: string;
  readonly to: string;
  readonly kind: CouncilKnowledgeRelationKind;
}

export interface CouncilKnowledgeGraphSnapshot {
  readonly nodes: readonly CouncilKnowledgeNode[];
  readonly relations: readonly CouncilKnowledgeRelation[];
  readonly generatedAt: string;
}

export interface CouncilKnowledgeGraphQuery {
  readonly query: string;
  readonly requester: string;
}