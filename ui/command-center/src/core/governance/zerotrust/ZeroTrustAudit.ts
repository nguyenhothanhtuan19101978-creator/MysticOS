/**
 * Zero Trust Audit Record
 */


export interface ZeroTrustAudit {


    id:string;


    entity:string;


    action:string;


    allowed:boolean;


    reason:string;


    timestamp:number;


}