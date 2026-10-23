export type AgentDecisionGovernanceState =
    | "OBSERVED"
    | "REVIEW_REQUIRED"
    | "APPROVED"
    | "REJECTED";

export interface AgentDecisionEvidence {
    readonly evidenceId: string;

    readonly proposalId: string;

    readonly source: string;

    readonly observations: readonly string[];

    readonly confidence: number;

    readonly governanceState:
        AgentDecisionGovernanceState;

    readonly generatedAt: string;
}