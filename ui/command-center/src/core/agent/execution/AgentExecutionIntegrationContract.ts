import type { AgentExecutionObservation } from "./AgentExecutionObservation";
import type { AgentExecutionPlan } from "./AgentExecutionPlan";

export interface AgentExecutionIntegrationContract {
    execute(
        plan: AgentExecutionPlan,
    ): AgentExecutionObservation;
}