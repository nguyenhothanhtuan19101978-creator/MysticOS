export type ReasoningConfidenceLevel =

    | "LOW"

    | "MEDIUM"

    | "HIGH";



export interface ConstitutionReasoningEvidence {


    entityId:

        string;


    evidenceCount:

        number;


    confidence:

        number;


    confidenceLevel:

        ReasoningConfidenceLevel;


    insight:

        string;


    createdAt:

        number;

}