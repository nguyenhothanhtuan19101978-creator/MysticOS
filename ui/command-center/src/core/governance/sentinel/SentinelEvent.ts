/**
 * Governance Sentinel Event
 *
 * MCK-003.GOV.SEC.7.4
 */


export type SentinelEventType =


    | "AGENT_ACTIVITY"

    | "POLICY_CHANGE"

    | "SECURITY_EVENT"

    | "SYSTEM_CHANGE"

    | "ACCESS_REQUEST";





export interface SentinelEvent {


    id:string;


    type:SentinelEventType;


    source:string;


    action:string;


    timestamp:number;


}