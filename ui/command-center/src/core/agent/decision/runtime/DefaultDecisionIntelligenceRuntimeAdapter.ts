import type { DecisionEvidenceConfidenceSignal }
from "../evidence/intelligence/DecisionEvidenceConfidenceSignal";

import type { DecisionRuntimeIntelligenceState }
from "./DecisionRuntimeIntelligenceState";

import type { DecisionIntelligenceRuntimeAdapter }
from "./DecisionIntelligenceRuntimeAdapter";


export class DefaultDecisionIntelligenceRuntimeAdapter
  implements DecisionIntelligenceRuntimeAdapter {


  adapt(
    signal: DecisionEvidenceConfidenceSignal
  ): DecisionRuntimeIntelligenceState {

    return {

      evidenceId:
        signal.evidenceId,

      confidence:
        signal.confidence,

      level:
        signal.level,

      status:
        "observed"

    };

  }

}