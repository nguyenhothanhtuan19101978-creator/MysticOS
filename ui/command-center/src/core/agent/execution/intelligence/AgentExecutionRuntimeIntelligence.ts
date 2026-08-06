export interface AgentExecutionRuntimeIntelligence {
  executionId: string;
  agentId: string;
  state: "HEALTHY" | "DEGRADED" | "FAILED";
  confidence: number;
  summary: string;
}
