import type { AgentExecutionPlan } from "./AgentExecutionPlan";

export interface AgentExecutionIntelligence {
    createPlan(): AgentExecutionPlan;
}