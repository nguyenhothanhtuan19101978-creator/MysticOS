/**
 * Founder Action Audit
 */


export interface FounderAudit {


    id:string;


    action:string;


    timestamp:number;


    actor:string;


    result:
        | "SUCCESS"
        | "FAILED";


}