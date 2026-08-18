export type JSXMigrationDecisionStatus =
    | "APPROVED"
    | "REJECTED"
    | "REVIEW_REQUIRED";


export interface JSXMigrationDecision {

    migrationId:string;

    status:JSXMigrationDecisionStatus;

    reason:string;

    rollbackRequired:boolean;

    authority:string;

}