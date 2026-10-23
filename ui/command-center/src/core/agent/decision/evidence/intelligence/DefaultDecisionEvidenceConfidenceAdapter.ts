import type { DecisionEvidenceIntelligence }
from "./DecisionEvidenceIntelligence";

import type { DecisionEvidenceConfidenceAdapter }
from "./DecisionEvidenceConfidenceAdapter";

import type { DecisionEvidenceConfidenceSignal }
from "./DecisionEvidenceConfidenceSignal";


export class DefaultDecisionEvidenceConfidenceAdapter
  implements DecisionEvidenceConfidenceAdapter {


  adapt(
    intelligence: DecisionEvidenceIntelligence
  ): DecisionEvidenceConfidenceSignal {

    const confidence =
      intelligence.confidence;


    let level:
      | "low"
      | "medium"
      | "high";


    if (confidence >= 0.8) {
      level = "high";
    }
    else if (confidence >= 0.5) {
      level = "medium";
    }
    else {
      level = "low";
    }


    return {
      evidenceId: intelligence.evidenceId,
      confidence,
      level
    };

  }

}