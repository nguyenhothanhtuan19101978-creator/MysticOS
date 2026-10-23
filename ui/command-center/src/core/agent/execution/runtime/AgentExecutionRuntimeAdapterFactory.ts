import type { AgentExecutionRuntimeAdapter } from "./AgentExecutionRuntimeAdapter";
import { DefaultAgentExecutionRuntimeAdapter } from "./DefaultAgentExecutionRuntimeAdapter";

export class AgentExecutionRuntimeAdapterFactory {

  static create(): AgentExecutionRuntimeAdapter {
    return new DefaultAgentExecutionRuntimeAdapter();
  }

}