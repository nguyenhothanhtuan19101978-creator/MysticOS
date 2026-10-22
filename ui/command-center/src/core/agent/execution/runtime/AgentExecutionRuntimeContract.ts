import type { AgentExecutionRuntimeRequest } from "./AgentExecutionRuntimeRequest";
import type { AgentExecutionRuntimeResult } from "./AgentExecutionRuntimeResult";
export interface AgentExecutionRuntimeContract {
  execute(
    request: AgentExecutionRuntimeRequest,
  ): Promise<AgentExecutionRuntimeResult>;
}
