export type MysticOSGovernanceDecision =
    | "ALLOW"
    | "REVIEW"
    | "REJECT"
    | "DEFER";

export type MysticOSGovernanceReason =
    | "SUFFICIENT_EVIDENCE"
    | "UNRESOLVED_DISSENT"
    | "INSUFFICIENT_EVIDENCE"
    | "HIGH_RISK"
    | "CONSTITUTION_BOUNDARY"
    | "REQUIRES_FOUNDER_REVIEW"
    | "TEMPORAL_DEFERMENT";

export interface MysticOSGovernanceDecisionRecord {

    decisionId:string;

    pairId:string;

    proposalId:string;

    counterProposalId:string;

    decision:MysticOSGovernanceDecision;

    reason:MysticOSGovernanceReason;

    confidence:number;

    evidenceIds:string[];

    dissentPresent:boolean;

    executionPermitted:boolean;

    createdAt:number;

    sealed:boolean;

}
