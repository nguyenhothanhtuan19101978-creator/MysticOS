import type { AgentExecutionRuntimeIntelligence }
from "../intelligence/AgentExecutionRuntimeIntelligence";

import type { AgentExecutionRuntimeSurface }
from "./AgentExecutionRuntimeSurface";

import type { AgentExecutionRuntimeSurfaceAdapter }
from "./AgentExecutionRuntimeSurfaceAdapter";


export class DefaultAgentExecutionRuntimeSurfaceAdapter
  implements AgentExecutionRuntimeSurfaceAdapter {

  present(
    intelligence: AgentExecutionRuntimeIntelligence
  ): AgentExecutionRuntimeSurface {

    return {
      executionId: intelligence.executionId,
      agentId: intelligence.agentId,
      status: intelligence.state,
      confidence: intelligence.confidence,
      message: intelligence.summary
    };

  }

}