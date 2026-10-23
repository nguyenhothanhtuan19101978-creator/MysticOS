/**
 * MysticOS Constitution Kernel
 *
 * Core constitutional types.
 *
 * Defines:
 * - Authority
 * - Actions
 * - Requests
 * - Decisions
 * - Rules
 */


export type AuthorityLevel =

    | "FOUNDER"

    | "GOVERNANCE"

    | "SYSTEM"

    | "AGENT";



export type ConstitutionAction =

    | "READ"

    | "EXECUTE"

    | "MODIFY_SYSTEM"

    | "MODIFY_CONSTITUTION"

    | "GRANT_PERMISSION"

    | "REVOKE_PERMISSION";



export interface ConstitutionActor {

    id:string;

    authority:AuthorityLevel;

}



export interface ConstitutionRequest {

    actor:ConstitutionActor;

    action:ConstitutionAction;

    target:string;

    reason?:string;

}



export interface ConstitutionDecision {

    allowed:boolean;

    reason:string;

    ruleId?:string;

}



export interface ConstitutionRule {

    id:string;

    name:string;

    description:string;

    enabled:boolean;

}
