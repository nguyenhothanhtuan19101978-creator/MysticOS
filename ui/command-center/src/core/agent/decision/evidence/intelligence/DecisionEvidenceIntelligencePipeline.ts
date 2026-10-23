import type { DecisionRuntimeEvidence } 
from "../runtime/DecisionRuntimeEvidence";

import type { DecisionEvidenceConfidenceSignal }
from "./DecisionEvidenceConfidenceSignal";


export interface DecisionEvidenceIntelligencePipeline {

  process(
    evidence: DecisionRuntimeEvidence
  ): DecisionEvidenceConfidenceSignal;

}