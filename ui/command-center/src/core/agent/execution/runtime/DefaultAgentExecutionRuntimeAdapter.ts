import type { AgentExecutionRuntimeAdapter } from "./AgentExecutionRuntimeAdapter";
import type { AgentExecutionRuntimeRequest } from "./AgentExecutionRuntimeRequest";
import type { AgentExecutionRuntimeResult } from "./AgentExecutionRuntimeResult";

export class DefaultAgentExecutionRuntimeAdapter
  implements AgentExecutionRuntimeAdapter {

  async execute(
    request: AgentExecutionRuntimeRequest
  ): Promise<AgentExecutionRuntimeResult> {

    return {
      executionId: request.executionId,
      success: true,
      output: null
    };
  }
}