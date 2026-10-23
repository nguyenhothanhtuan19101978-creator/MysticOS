export type GovernanceAuditAction =

    | "MEMORY_ACCESS"
    | "AUTHORITY_CHECK"
    | "POLICY_DECISION";




export interface GovernanceAuditRecord {


    id:string;


    actor:string;


    action:GovernanceAuditAction;


    result:boolean;


    reason:string;


    timestamp:number;


}
