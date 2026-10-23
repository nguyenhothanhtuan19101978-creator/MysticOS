 /**
 * MysticOS Constitution Intelligence Interface
 *
 * ConstitutionIntelligenceTypes
 *
 * MCK-028.5-A
 *
 * External read-only data contracts.
 *
 * This layer must not expose
 * Constitution internal services.
 */





export interface ConstitutionStatusView {


    active:boolean;


    rulesCount:number;


    auditCount:number;


}







export interface ConstitutionRuleView {


    id:string;


    name:string;


    description?:string;


}







export interface ConstitutionAuditView {


    id:string;


    timestamp:number;


    action:string;


    source?:string;


}







export interface ConstitutionObservationView {


    active:boolean;


    ruleCount:number;


    auditCount:number;


    generatedAt:number;


}







export interface ConstitutionSnapshotView {


    active:boolean;


    ruleCount:number;


    auditCount:number;


    generatedAt:number;


}