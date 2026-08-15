export interface OperationalUpgradeExecutionBoundary {

    governanceDecision:
        | "ALLOW"
        | "REVIEW"
        | "BLOCK";

    constitutionImpact:boolean;

    founderApprovalRequired:boolean;

}
