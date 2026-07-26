/**
 * Safety Decision Audit
 */


export interface SafetyAudit {


    id:string;


    agentId:string;


    action:string;


    risk:string;


    approved:boolean;


    timestamp:number;


}