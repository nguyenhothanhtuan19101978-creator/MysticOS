import type { AgentDecisionGovernanceState } from "../AgentDecisionGovernance";

export interface DecisionGovernanceObservation {
    readonly observationId: string;
    readonly state: AgentDecisionGovernanceState;
    readonly confidence: number;
    readonly summary: string;
    readonly observedAt: string;
}