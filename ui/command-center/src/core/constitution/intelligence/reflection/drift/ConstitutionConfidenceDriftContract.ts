export type ConfidenceDriftStatus =

    | "STABLE"

    | "DECLINING"

    | "IMPROVING";



export interface ConstitutionConfidenceSample {


    sampleId:

        string;


    confidence:

        number;


    timestamp:

        number;

}



export interface ConstitutionConfidenceDriftReport {


    constitutionId:

        string;


    status:

        ConfidenceDriftStatus;


    previousConfidence:

        number;


    currentConfidence:

        number;


    delta:

        number;


    generatedAt:

        number;

}