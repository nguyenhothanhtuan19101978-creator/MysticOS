export type ConstitutionIntelligenceHealthStatus =

    | "HEALTHY"

    | "WARNING"

    | "CRITICAL";



export interface ConstitutionIntelligenceHealthRecord {


    moduleId:

        string;


    healthStatus:

        ConstitutionIntelligenceHealthStatus;


    confidence:

        number;


    evidenceCoverage:

        number;


    maturityIndex:

        number;


    observedAt:

        number;

}