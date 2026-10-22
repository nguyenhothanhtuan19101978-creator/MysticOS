export interface ExecutionResult {
  taskId: string;

  agentId: string;

  success: boolean;

  output: string;

  timestamp: number;
}
