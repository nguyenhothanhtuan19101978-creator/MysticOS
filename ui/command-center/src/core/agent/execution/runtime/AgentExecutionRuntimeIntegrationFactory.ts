import type { AgentExecutionRuntimeIntegration } from "./AgentExecutionRuntimeIntegration";
import type { AgentExecutionRuntimeAdapter } from "./AgentExecutionRuntimeAdapter";
import { AgentExecutionRuntimeAdapterFactory } from "./AgentExecutionRuntimeAdapterFactory";

class DefaultAgentExecutionRuntimeIntegration
  implements AgentExecutionRuntimeIntegration {

  constructor(
    private readonly adapter: AgentExecutionRuntimeAdapter
  ) {}

  execute(
    request: Parameters<AgentExecutionRuntimeAdapter["execute"]>[0]
  ) {
    return this.adapter.execute(request);
  }
}

export class AgentExecutionRuntimeIntegrationFactory {

  static create(): AgentExecutionRuntimeIntegration {

    return new DefaultAgentExecutionRuntimeIntegration(
      AgentExecutionRuntimeAdapterFactory.create()
    );

  }

}