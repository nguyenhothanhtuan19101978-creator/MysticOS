// src/core/policy/PolicyDecision.ts


export interface PolicyDecision {


    allowed:boolean;


    reason:string;


    policyId:string;


    confidence:number;


    timestamp:number;


}