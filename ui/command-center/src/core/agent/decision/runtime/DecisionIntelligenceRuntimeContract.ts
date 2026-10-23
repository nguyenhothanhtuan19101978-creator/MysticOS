import type { DecisionEvidenceConfidenceSignal }
from "../evidence/intelligence/DecisionEvidenceConfidenceSignal";

import type { DecisionRuntimeIntelligenceState }
from "./DecisionRuntimeIntelligenceState";


export interface DecisionIntelligenceRuntimeContract {

  observe(
    signal: DecisionEvidenceConfidenceSignal
  ): DecisionRuntimeIntelligenceState;

}