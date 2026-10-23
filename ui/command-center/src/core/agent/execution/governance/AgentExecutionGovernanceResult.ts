import type {
    AgentExecutionGovernanceState,
} from "./AgentExecutionGovernance";

export interface AgentExecutionGovernanceResult {
    readonly state: AgentExecutionGovernanceState;
    readonly confidence: number;
    readonly observations: readonly string[];
    readonly evaluatedAt: string;
}