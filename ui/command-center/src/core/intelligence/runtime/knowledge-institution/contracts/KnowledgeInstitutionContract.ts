export type KnowledgeInstitutionType =
    | "ACADEMY"
    | "ARCHIVE"
    | "RESEARCH_CENTER"
    | "GOVERNANCE_BODY"
    | "INTELLIGENCE_HOUSE"
    | "KNOWLEDGE_GUILD"
    | "CULTURAL_INSTITUTION"
    | "OTHER";

export type KnowledgeInstitutionStatus =
    | "FORMING"
    | "ACTIVE"
    | "SUSPENDED"
    | "DISSOLVED";

export interface KnowledgeInstitution {
    institutionId: string;
    name: string;
    type: KnowledgeInstitutionType;
    description: string;
    knowledgeDomains: string[];
    status: KnowledgeInstitutionStatus;
    createdAt: number;
}
