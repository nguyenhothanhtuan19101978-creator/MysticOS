/**
 * Threat Assessment Result
 */


export type ThreatLevel =


    | "LOW"

    | "MEDIUM"

    | "HIGH"

    | "CRITICAL";





export interface ThreatAssessment {


    level:ThreatLevel;


    detected:boolean;


    reason:string;


}