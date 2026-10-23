export type KnowledgeInstitutionRelationshipType =
    | "COLLABORATES_WITH"
    | "EXCHANGES_WITH"
    | "DEPENDS_ON"
    | "GOVERNS"
    | "COMPETES_WITH"
    | "ASSOCIATED_WITH";

export interface KnowledgeInstitutionRelationship {
    relationshipId: string;
    sourceInstitutionId: string;
    targetInstitutionId: string;
    type: KnowledgeInstitutionRelationshipType;
    confidence: number;
    createdAt: number;
}
