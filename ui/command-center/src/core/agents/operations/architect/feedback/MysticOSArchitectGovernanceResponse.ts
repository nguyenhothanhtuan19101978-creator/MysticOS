export type MysticOSArchitectGovernanceResponseAction =
    | "ALLOW"
    | "CONDITIONAL"
    | "REJECT"
    | "ESCALATE";

export interface MysticOSArchitectGovernanceResponse {

    responseId:string;

    handoffId:string;

    proposalId:string;

    decisionId:string;

    pairId:string;

    action:MysticOSArchitectGovernanceResponseAction;

    rationale:string;

    conditions:string[];

    requiredChanges:string[];

    governanceEvidenceIds:string[];

    founderIntentVerified:boolean;

    confidence:number;

    feedbackRequired:boolean;

    createdAt:number;

    sealed:boolean;

}
