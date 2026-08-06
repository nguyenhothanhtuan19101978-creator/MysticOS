import type { AgentExecutionPlan } from "../AgentExecutionPlan";
import type { AgentExecutionGovernanceResult } from "./AgentExecutionGovernanceResult";

export interface AgentExecutionGovernanceContract {
    evaluate(
        plan: AgentExecutionPlan,
    ): AgentExecutionGovernanceResult;
}