import type { AgentExecutionEvidence } from "./AgentExecutionEvidence";
import type { AgentExecutionPlan } from "./AgentExecutionPlan";

export interface AgentExecutionContract {
    createPlan(): AgentExecutionPlan;

    generateEvidence(
        plan: AgentExecutionPlan,
    ): AgentExecutionEvidence;
}