export type MysticOSArchitectArbitrationDecision =
    | "ALLOW"
    | "CONDITIONAL"
    | "REJECT"
    | "ESCALATE";

export interface MysticOSArchitectArbitrationResult {

    arbitrationId:string;

    pairId:string;

    proposalId:string;

    decision:MysticOSArchitectArbitrationDecision;

    winningBasis:
        "CONSTITUTION"
        | "FOUNDER_INTENT"
        | "REALITY"
        | "ARCHITECTURE"
        | "NONE";

    rationale:string;

    conditions:string[];

    evidenceIds:string[];

    founderIntentVerified:boolean;

    constitutionalConflict:boolean;

    confidence:number;

    governanceRequired:boolean;

    createdAt:number;

    sealed:boolean;

}
