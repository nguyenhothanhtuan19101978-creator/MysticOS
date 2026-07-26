/**
 * Governance Threat Response
 */


export type ThreatAction =


    | "LOG"

    | "BLOCK"

    | "LOCK_AGENT"

    | "EMERGENCY_MODE";





export interface ThreatResponse {


    action:ThreatAction;


    executed:boolean;


    timestamp:number;


}