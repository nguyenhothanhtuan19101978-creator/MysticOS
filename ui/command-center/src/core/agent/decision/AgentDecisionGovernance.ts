export type AgentDecisionGovernanceState =
    | "OBSERVED"
    | "REVIEW_REQUIRED"
    | "APPROVED"
    | "REJECTED";

export interface AgentDecisionGovernance {
    readonly state: AgentDecisionGovernanceState;
    readonly reviewer: string;
    readonly policyVersion: string;
    readonly notes: readonly string[];
}