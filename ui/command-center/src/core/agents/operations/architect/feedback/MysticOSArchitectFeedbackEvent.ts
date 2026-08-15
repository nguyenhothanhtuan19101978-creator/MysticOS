export type MysticOSArchitectFeedbackOutcome =
    | "ACCEPTED"
    | "MODIFIED"
    | "REJECTED"
    | "ESCALATED";

export interface MysticOSArchitectFeedbackEvent {

    feedbackId:string;

    pairId:string;

    proposalId:string;

    decisionId:string;

    responseId:string;

    outcome:MysticOSArchitectFeedbackOutcome;

    governanceRationale:string;

    conditions:string[];

    requiredChanges:string[];

    evidenceIds:string[];

    learningSignals:string[];

    createdAt:number;

    sealed:boolean;

}
