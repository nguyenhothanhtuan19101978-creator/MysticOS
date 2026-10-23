export type AgentExecutionGovernanceState =
    | "PLANNED"
    | "REVIEW_REQUIRED"
    | "APPROVED"
    | "REJECTED";

export interface AgentExecutionGovernance {
    readonly state: AgentExecutionGovernanceState;
    readonly reviewer: string;
    readonly policyVersion: string;
    readonly notes: readonly string[];
}