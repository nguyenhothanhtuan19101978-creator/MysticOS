// src/core/security/intelligence/confidence/SecurityThreatConfidenceTypes.ts


export type ConfidenceLevel =


    | "LOW"

    | "MEDIUM"

    | "HIGH";





export interface SecurityThreatConfidence {


    eventId:string;


    baseThreatLevel:

        | "LOW"
        | "MEDIUM"
        | "HIGH";



    historicalScore:number;



    confidence:number;



    level:ConfidenceLevel;



    timestamp:number;


}
