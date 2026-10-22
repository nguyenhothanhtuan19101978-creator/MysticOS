export interface AgentExecutionRuntimeResult {
  executionId: string;
  success: boolean;
  output?: unknown;
  error?: string;
}
