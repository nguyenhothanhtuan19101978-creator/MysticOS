import type { DecisionRuntimeIntelligenceState }
from "./DecisionRuntimeIntelligenceState";

import type { DecisionRuntimeIntelligenceSurface }
from "./DecisionRuntimeIntelligenceSurface";


export interface DecisionRuntimeIntelligenceSurfaceContract {

  publish(
    state: DecisionRuntimeIntelligenceState
  ): DecisionRuntimeIntelligenceSurface;

}