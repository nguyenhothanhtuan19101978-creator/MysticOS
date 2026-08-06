import type { AgentExecutionGovernanceObservation } 
from "../governance/AgentExecutionGovernanceObservation";

import type { AgentExecutionRuntimeIntelligence }
from "./AgentExecutionRuntimeIntelligence";


export interface AgentExecutionRuntimeIntelligenceAdapter {

  analyze(
    observation: AgentExecutionGovernanceObservation
  ): AgentExecutionRuntimeIntelligence;

}