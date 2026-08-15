export interface MysticOSArchitectExecutionAuthorization {

    authorizationId:string;

    proposalId:string;

    pairId:string;

    capabilityId:string;

    deliberationOutcome:
        "CONSENSUS"
        | "DISSENT"
        | "INCONCLUSIVE";

    governanceDecision:
        "ALLOW"
        | "DENY";

    authorizedBy:string;

    reason:string;

    createdAt:number;

    sealed:boolean;

}
