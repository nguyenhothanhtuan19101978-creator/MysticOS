import type { AgentExecutionRuntimeIntegration } from "./AgentExecutionRuntimeIntegration";

export class AgentExecutionRuntimeRegistry {

  private static integration:
    AgentExecutionRuntimeIntegration | undefined;

  static register(
    integration: AgentExecutionRuntimeIntegration
  ): void {
    this.integration = integration;
  }

  static resolve():
    AgentExecutionRuntimeIntegration {

    if (!this.integration) {
      throw new Error(
        "Agent execution runtime integration not registered"
      );
    }

    return this.integration;
  }
}