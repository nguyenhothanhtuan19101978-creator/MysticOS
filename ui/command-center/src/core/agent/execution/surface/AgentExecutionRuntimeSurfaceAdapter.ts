import type { AgentExecutionRuntimeIntelligence }
from "../intelligence/AgentExecutionRuntimeIntelligence";

import type { AgentExecutionRuntimeSurface }
from "./AgentExecutionRuntimeSurface";


export interface AgentExecutionRuntimeSurfaceAdapter {

  present(
    intelligence: AgentExecutionRuntimeIntelligence
  ): AgentExecutionRuntimeSurface;

}