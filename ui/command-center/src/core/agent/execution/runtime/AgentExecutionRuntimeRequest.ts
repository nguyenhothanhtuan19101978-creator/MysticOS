export interface AgentExecutionRuntimeRequest {
  executionId: string;
  agentId: string;
  capability: string;
  payload: unknown;
}
