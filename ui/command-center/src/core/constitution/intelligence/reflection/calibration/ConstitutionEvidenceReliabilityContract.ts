export type EvidenceReliabilityLevel =

    | "HIGH"

    | "MEDIUM"

    | "LOW";



export interface EvidenceReliabilityAssessment {


    evidenceId:

        string;


    originalConfidence:

        number;


    calibratedConfidence:

        number;


    reliability:

        EvidenceReliabilityLevel;


    reason:

        string;


    assessedAt:

        number;

}