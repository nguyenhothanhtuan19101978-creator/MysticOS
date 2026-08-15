export type MysticOSArchitectExecutionProposalStatus =
    | "PROPOSED"
    | "READY_FOR_GOVERNANCE"
    | "WITHDRAWN";

export interface MysticOSArchitectExecutionProposal {

    proposalId:string;

    decisionId:string;

    pairId:string;

    action:
        "PROCEED"
        | "PROCEED_WITH_CONDITIONS";

    objective:string;

    conditions:string[];

    evidenceIds:string[];

    architectReviewIds:string[];

    dissentIds:string[];

    founderIntentVerified:boolean;

    confidence:number;

    status:MysticOSArchitectExecutionProposalStatus;

    executionAuthority:
        "GOVERNANCE_ONLY";

    createdAt:number;

    sealed:boolean;

}
