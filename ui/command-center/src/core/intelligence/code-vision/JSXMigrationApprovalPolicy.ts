export interface JSXMigrationApprovalPolicy {

    maxRisk:
        | "LOW"
        | "MEDIUM"
        | "HIGH";


    requireRollback:boolean;


    autoApprove:boolean;

}


export const DEFAULT_MIGRATION_POLICY:
JSXMigrationApprovalPolicy = {

    maxRisk:"LOW",

    requireRollback:true,

    autoApprove:false

};