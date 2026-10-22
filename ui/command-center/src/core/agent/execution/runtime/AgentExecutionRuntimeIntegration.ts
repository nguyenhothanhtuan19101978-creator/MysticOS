import type { AgentExecutionRuntimeRequest } from "./AgentExecutionRuntimeRequest";
import type { AgentExecutionRuntimeResult } from "./AgentExecutionRuntimeResult";

export interface AgentExecutionRuntimeIntegration {
  execute(
    request: AgentExecutionRuntimeRequest,
  ): Promise<AgentExecutionRuntimeResult>;
}
