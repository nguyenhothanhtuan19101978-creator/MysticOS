import type { AgentExecutionRuntimeRequest } from "./AgentExecutionRuntimeRequest";
import type { AgentExecutionRuntimeResult } from "./AgentExecutionRuntimeResult";

export interface AgentExecutionRuntimeAdapter {
  execute(
    request: AgentExecutionRuntimeRequest,
  ): Promise<AgentExecutionRuntimeResult>;
}
