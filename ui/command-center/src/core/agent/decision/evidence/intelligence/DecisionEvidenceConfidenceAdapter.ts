import type { DecisionEvidenceIntelligence }
from "./DecisionEvidenceIntelligence";

import type { DecisionEvidenceConfidenceSignal }
from "./DecisionEvidenceConfidenceSignal";


export interface DecisionEvidenceConfidenceAdapter {

  adapt(
    intelligence: DecisionEvidenceIntelligence
  ): DecisionEvidenceConfidenceSignal;

}