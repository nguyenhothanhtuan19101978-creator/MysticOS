import type { JSXSafeMigrationPlan } from "./JSXSafeMigrationPlan";


import type { JSXMigrationDecision } from "./JSXMigrationDecision";


import {
  DEFAULT_MIGRATION_POLICY,
} from "./JSXMigrationApprovalPolicy";
import type { JSXMigrationApprovalPolicy } from "./JSXMigrationApprovalPolicy";



export class JSXMigrationGovernance {

    private readonly policy: JSXMigrationApprovalPolicy;

    constructor(
        policy: JSXMigrationApprovalPolicy = DEFAULT_MIGRATION_POLICY,
    ) {
        this.policy = policy;
    }



evaluate(
plan:JSXSafeMigrationPlan
):
JSXMigrationDecision {


if(
plan.risk !== this.policy.maxRisk
){

return {

migrationId:
plan.id,

status:
"REVIEW_REQUIRED",

reason:
"Migration risk exceeds automatic approval policy",

rollbackRequired:true,

authority:
"GOVERNANCE_LAYER"

};

}



if(
!plan.reversible &&
this.policy.requireRollback
){

return {

migrationId:
plan.id,

status:
"REJECTED",

reason:
"Rollback capability required",

rollbackRequired:true,

authority:
"GOVERNANCE_LAYER"

};

}



return {

migrationId:
plan.id,

status:
"REVIEW_REQUIRED",

reason:
"Awaiting explicit migration approval",

rollbackRequired:
this.policy.requireRollback,

authority:
"GOVERNANCE_LAYER"

};


}


}