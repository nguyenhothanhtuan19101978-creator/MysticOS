import type { AgentExecutionPlan } from "../AgentExecutionPlan";

export interface AgentExecutionGovernanceContext {
    readonly plan: AgentExecutionPlan;
    readonly startedAt: string;
}