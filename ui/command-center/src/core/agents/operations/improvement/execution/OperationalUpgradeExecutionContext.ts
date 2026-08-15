export interface OperationalUpgradeExecutionContext {

    agentId:string;

    recommendationId:string;

    targetCapability:string;

    governanceDecision:
        | "ALLOW"
        | "REVIEW"
        | "BLOCK";

    constitutionImpact:boolean;

}
