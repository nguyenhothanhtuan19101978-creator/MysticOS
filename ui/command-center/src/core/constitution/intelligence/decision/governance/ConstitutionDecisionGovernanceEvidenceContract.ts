export type DecisionGovernanceEvidenceLevel =

    | "INFORMATIONAL"

    | "REVIEW"

    | "IMPORTANT";



export interface ConstitutionDecisionGovernanceEvidence {


    evidenceId:

        string;


    optionId:

        string;


    level:

        DecisionGovernanceEvidenceLevel;


    confidence:

        number;


    summary:

        string;


    createdAt:

        number;

}