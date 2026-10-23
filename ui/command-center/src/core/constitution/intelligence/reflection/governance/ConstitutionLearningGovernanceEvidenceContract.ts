export type LearningEvidenceLevel =

    | "INFORMATIONAL"

    | "REVIEW"

    | "IMPORTANT";



export interface ConstitutionLearningGovernanceEvidence {


    evidenceId:

        string;


    entityId:

        string;


    planId:

        string;


    patternType:

        string;


    level:

        LearningEvidenceLevel;


    confidence:

        number;


    summary:

        string;


    createdAt:

        number;

}