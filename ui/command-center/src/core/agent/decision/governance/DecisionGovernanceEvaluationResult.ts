import type {
    AgentDecisionGovernanceState,
} from "../AgentDecisionGovernance";

export interface DecisionGovernanceEvaluationResult {
    readonly state: AgentDecisionGovernanceState;
    readonly confidence: number;
    readonly observations: readonly string[];
    readonly evaluatedAt: string;
}