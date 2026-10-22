export interface AgentExecutionGovernanceObservation {
  executionId: string;
  agentId: string;
  allowed: boolean;
  reason?: string;
  timestamp: number;
}
