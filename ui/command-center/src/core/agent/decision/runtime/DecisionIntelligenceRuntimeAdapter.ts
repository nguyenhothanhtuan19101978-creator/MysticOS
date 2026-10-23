import type { DecisionEvidenceConfidenceSignal }
from "../evidence/intelligence/DecisionEvidenceConfidenceSignal";

import type { DecisionRuntimeIntelligenceState }
from "./DecisionRuntimeIntelligenceState";


export interface DecisionIntelligenceRuntimeAdapter {

  adapt(
    signal: DecisionEvidenceConfidenceSignal
  ): DecisionRuntimeIntelligenceState;

}