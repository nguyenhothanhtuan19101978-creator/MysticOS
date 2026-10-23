import type { AgentExecutionGovernanceObservation }
from "../governance/AgentExecutionGovernanceObservation";

import type { AgentExecutionRuntimeIntelligence }
from "./AgentExecutionRuntimeIntelligence";

import type { AgentExecutionRuntimeIntelligenceAdapter }
from "./AgentExecutionRuntimeIntelligenceAdapter";


export class DefaultAgentExecutionRuntimeIntelligenceAdapter
  implements AgentExecutionRuntimeIntelligenceAdapter {

  analyze(
    observation: AgentExecutionGovernanceObservation
  ): AgentExecutionRuntimeIntelligence {

    return {
      executionId: observation.executionId,
      agentId: observation.agentId,
      state: observation.allowed
        ? "HEALTHY"
        : "DEGRADED",
      confidence: observation.allowed
        ? 0.9
        : 0.5,
      summary: observation.reason ?? "No governance observation"
    };

  }

}