import type { AgentExecutionRuntimeRequest } from "./AgentExecutionRuntimeRequest";
import type { AgentExecutionRuntimeResult } from "./AgentExecutionRuntimeResult";
import { AgentExecutionRuntimeRegistry } from "./AgentExecutionRuntimeRegistry";

export class AgentExecutionRuntimeOrchestrationBridge {

  execute(
    request: AgentExecutionRuntimeRequest
  ): Promise<AgentExecutionRuntimeResult> {

    return AgentExecutionRuntimeRegistry
      .resolve()
      .execute(request);
  }

}