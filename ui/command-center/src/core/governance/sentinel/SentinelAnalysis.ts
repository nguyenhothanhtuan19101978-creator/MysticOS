/**
 * Sentinel Analysis Result
 */


export type SentinelRisk =


    | "NORMAL"

    | "WARNING"

    | "HIGH"

    | "CRITICAL";





export interface SentinelAnalysis {


    risk:SentinelRisk;


    deviation:boolean;


    explanation:string;


}