export interface MysticOSArchitectDecisionSynthesisInput {

    pairId:string;

    proposalId:string;

    architectReviewIds:string[];

    evidenceIds:string[];

    dissentIds:string[];

    arbitrationId:string | null;

    arbitrationDecision:
        "ALLOW"
        | "CONDITIONAL"
        | "REJECT"
        | "ESCALATE"
        | null;

    arbitrationConditions:string[];

    founderIntentVerified:boolean;

    confidence:number;

    sealed:boolean;

}
