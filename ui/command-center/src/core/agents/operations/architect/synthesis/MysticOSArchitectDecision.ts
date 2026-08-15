export type MysticOSArchitectDecisionAction =
    | "PROCEED"
    | "PROCEED_WITH_CONDITIONS"
    | "REJECT"
    | "ESCALATE";

export interface MysticOSArchitectDecision {

    decisionId:string;

    pairId:string;

    proposalId:string;

    action:MysticOSArchitectDecisionAction;

    rationale:string;

    conditions:string[];

    evidenceIds:string[];

    architectReviewIds:string[];

    dissentIds:string[];

    arbitrationId:string | null;

    founderIntentVerified:boolean;

    confidence:number;

    executionAuthorized:boolean;

    createdAt:number;

    sealed:boolean;

}
