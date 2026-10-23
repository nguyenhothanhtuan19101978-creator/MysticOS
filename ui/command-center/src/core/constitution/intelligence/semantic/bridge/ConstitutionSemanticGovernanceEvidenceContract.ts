export type SemanticGovernancePriority =

    | "LOW"

    | "MEDIUM"

    | "HIGH";



export interface ConstitutionSemanticGovernanceEvidence {


    evidenceId:

        string;


    constitutionId:

        string;


    entityId:

        string;


    priority:

        SemanticGovernancePriority;


    confidence:

        number;


    summary:

        string;


    createdAt:

        number;

}