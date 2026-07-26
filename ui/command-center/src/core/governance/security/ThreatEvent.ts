/**
 * Governance Threat Event
 *
 * MCK-003.GOV.SEC.6.5
 */


export type ThreatType =


    | "UNAUTHORIZED_ACCESS"

    | "PERMISSION_ESCALATION"

    | "POLICY_CONFLICT"

    | "ABNORMAL_AGENT_BEHAVIOR"

    | "GOVERNANCE_BYPASS";





export interface ThreatEvent {


    id:string;


    type:ThreatType;


    source:string;


    description:string;


    timestamp:number;


}