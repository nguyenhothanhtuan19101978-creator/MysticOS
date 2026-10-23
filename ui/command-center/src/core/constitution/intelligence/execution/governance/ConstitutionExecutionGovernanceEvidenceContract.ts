export type ExecutionGovernanceEvidenceLevel =

    | "INFORMATIONAL"

    | "REVIEW"

    | "IMPORTANT";



export interface ConstitutionExecutionGovernanceEvidence {


    evidenceId:

        string;


    entityId:

        string;


    planId:

        string;


    boundaryState:

        string;


    level:

        ExecutionGovernanceEvidenceLevel;


    confidence:

        number;


    summary:

        string;


    createdAt:

        number;

}