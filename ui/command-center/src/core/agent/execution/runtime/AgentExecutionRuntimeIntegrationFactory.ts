import type { AgentExecutionRuntimeIntegration } from "./AgentExecutionRuntimeIntegration";
import type { AgentExecutionRuntimeAdapter } from "./AgentExecutionRuntimeAdapter";
import { AgentExecutionRuntimeAdapterFactory } from "./AgentExecutionRuntimeAdapterFactory";

class DefaultAgentExecutionRuntimeIntegration
  implements AgentExecutionRuntimeIntegration {

  private readonly adapter: AgentExecutionRuntimeAdapter;

constructor(
  adapter: AgentExecutionRuntimeAdapter,
) {
  this.adapter = adapter;
}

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