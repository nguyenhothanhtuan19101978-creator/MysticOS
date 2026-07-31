export type GovernanceViolationType =

    | "MEMORY_BYPASS"
    | "GATEWAY_BYPASS"
    | "UNAUTHORIZED_ACCESS"
    | "POLICY_FAILURE";




export type GovernanceViolationSeverity =

    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";




export interface GovernanceViolationRecord {


    id:string;


    type:GovernanceViolationType;


    severity:GovernanceViolationSeverity;


    actor:string;


    description:string;


    evidenceIds:string[];


    timestamp:number;


}
