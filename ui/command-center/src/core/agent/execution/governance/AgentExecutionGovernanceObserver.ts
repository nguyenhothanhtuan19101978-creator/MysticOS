import type { AgentExecutionEvidence } from "../evidence/AgentExecutionEvidence";
import type { AgentExecutionGovernanceObservation } from "./AgentExecutionGovernanceObservation";

export interface AgentExecutionGovernanceObserver {

  observe(
    evidence: AgentExecutionEvidence
  ): AgentExecutionGovernanceObservation;

}