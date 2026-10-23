import type { AgentExecutionEvidence } from "../evidence/AgentExecutionEvidence";
import type { AgentExecutionGovernanceObservation } from "./AgentExecutionGovernanceObservation";
import type { AgentExecutionGovernanceObserver } from "./AgentExecutionGovernanceObserver";

export class DefaultAgentExecutionGovernanceObserver
  implements AgentExecutionGovernanceObserver {

  observe(
    evidence: AgentExecutionEvidence
  ): AgentExecutionGovernanceObservation {

    return {
      executionId: evidence.executionId,
      agentId: evidence.agentId,
      allowed: evidence.success,
      reason: evidence.success
        ? "Execution evidence accepted"
        : "Execution evidence rejected",
      timestamp: Date.now()
    };
  }
}