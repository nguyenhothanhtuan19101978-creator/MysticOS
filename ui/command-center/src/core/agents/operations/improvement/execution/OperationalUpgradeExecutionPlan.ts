export interface OperationalUpgradeExecutionPlan {

    planId:string;

    recommendationId:string;

    targetCapability:string;

    executionMode:
        | "AUTHORIZED"
        | "REVIEW_REQUIRED"
        | "BLOCKED";

    constitutionImpact:boolean;

    requiresFounderApproval:boolean;

}
