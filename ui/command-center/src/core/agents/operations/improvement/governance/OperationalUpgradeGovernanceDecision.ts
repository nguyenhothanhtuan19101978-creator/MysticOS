export interface OperationalUpgradeGovernanceDecision {

    recommendationId:string;

    decision:
        | "ALLOW"
        | "REVIEW"
        | "BLOCK";

    reason:string;

    governanceRequired:boolean;

}
