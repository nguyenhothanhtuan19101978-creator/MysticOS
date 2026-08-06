import type { AgentExecutionGovernanceResult } from "./AgentExecutionGovernanceResult";

export interface AgentExecutionGovernanceEvidence {
    readonly evaluation: AgentExecutionGovernanceResult;
    readonly recordedAt: string;
}