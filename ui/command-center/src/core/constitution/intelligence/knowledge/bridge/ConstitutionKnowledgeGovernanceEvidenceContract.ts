export type KnowledgeGovernancePriority =

    | "LOW"

    | "MEDIUM"

    | "HIGH";



export interface ConstitutionKnowledgeGovernanceEvidence {


    evidenceId:

        string;


    constitutionId:

        string;


    priority:

        KnowledgeGovernancePriority;


    entityId:

        string;


    relationshipCount:

        number;


    summary:

        string;


    createdAt:

        number;

}