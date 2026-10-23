import type { DecisionEvidenceRecord }
from "../DecisionEvidenceRecord";

import type { DecisionEvidenceIntelligence }
from "./DecisionEvidenceIntelligence";

export interface DecisionEvidenceIntelligenceContract {

  analyze(
    evidence: DecisionEvidenceRecord
  ): DecisionEvidenceIntelligence;

}