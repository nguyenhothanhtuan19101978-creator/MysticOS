import type { DecisionRuntimeIntelligenceSurfaceContract }
from "./DecisionRuntimeIntelligenceSurfaceContract";

import type { DecisionRuntimeIntelligenceState }
from "./DecisionRuntimeIntelligenceState";

import type { DecisionRuntimeIntelligenceSurface }
from "./DecisionRuntimeIntelligenceSurface";


export class DefaultDecisionRuntimeIntelligenceSurfaceAdapter
  implements DecisionRuntimeIntelligenceSurfaceContract {


  publish(
    state: DecisionRuntimeIntelligenceState
  ): DecisionRuntimeIntelligenceSurface {

    return {

      evidenceId:
        state.evidenceId,

      confidence:
        state.confidence,

      level:
        state.level,

      status:
        state.status,

      visible:
        true

    };

  }

}