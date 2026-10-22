export interface AgentExecutionRuntimeSurface {
  executionId: string;
  agentId: string;
  status: string;
  confidence: number;
  message: string;
}
