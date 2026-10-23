export type PlanningGovernanceEvidenceLevel =

    | "INFORMATIONAL"

    | "REVIEW"

    | "IMPORTANT";



export interface ConstitutionPlanningGovernanceEvidence {


    evidenceId:

        string;


    planId:

        string;


    level:

        PlanningGovernanceEvidenceLevel;


    validationStatus:

        string;


    confidence:

        number;


    summary:

        string;


    createdAt:

        number;

}