export type ConstitutionEvidenceType =

    | "STATUS"

    | "RULE"

    | "AUDIT"

    | "RISK";



export interface ConstitutionEvidenceRecord {


    evidenceId:

        string;


    type:

        ConstitutionEvidenceType;


    source:

        string;


    summary:

        string;


    confidence:

        number;


    timestamp:

        number;

}



export interface ConstitutionIntelligenceReport {


    constitutionId:

        string;


    totalEvidence:

        number;


    averageConfidence:

        number;


    health:

        string;


    evidence:

        ConstitutionEvidenceRecord[];


    generatedAt:

        number;

}