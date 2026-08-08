export type ReasoningGovernanceEvidenceLevel =

    | "INFORMATIONAL"

    | "REVIEW"

    | "IMPORTANT";



export interface ConstitutionReasoningGovernanceEvidence {


    evidenceId:

        string;


    entityId:

        string;


    level:

        ReasoningGovernanceEvidenceLevel;


    boundaryStatus:

        string;


    confidence:

        number;


    summary:

        string;


    createdAt:

        number;

}