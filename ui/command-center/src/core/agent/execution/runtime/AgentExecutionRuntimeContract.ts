export interface AgentExecutionRuntimeContract {
  execute(
    request: AgentExecutionRuntimeRequest
  ): Promise<AgentExecutionRuntimeResult>;
}