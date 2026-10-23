import type { DecisionEvidenceRecord }
from "../DecisionEvidenceRecord";

import type { DecisionEvidenceIntelligence }
from "./DecisionEvidenceIntelligence";


export interface DecisionEvidencePatternAnalyzer {

  analyze(
    evidence: DecisionEvidenceRecord
  ): DecisionEvidenceIntelligence;

}