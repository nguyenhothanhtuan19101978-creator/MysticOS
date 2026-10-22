export interface AgentExecutionEvidence {
  executionId: string;
  agentId: string;
  timestamp: number;
  success: boolean;
  output?: unknown;
  error?: string;
}
