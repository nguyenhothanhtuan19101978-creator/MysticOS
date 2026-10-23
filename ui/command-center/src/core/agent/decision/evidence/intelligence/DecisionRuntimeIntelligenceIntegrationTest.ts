import { DefaultDecisionEvidencePatternAnalyzer }
from "./DefaultDecisionEvidencePatternAnalyzer";

import { DefaultDecisionEvidenceConfidenceAdapter }
from "./DefaultDecisionEvidenceConfidenceAdapter";

import { DecisionRuntimeIntelligenceService }
from "./DecisionRuntimeIntelligenceService";


const analyzer =
  new DefaultDecisionEvidencePatternAnalyzer();


const confidenceAdapter =
  new DefaultDecisionEvidenceConfidenceAdapter();


const service =
  new DecisionRuntimeIntelligenceService(
    analyzer,
    confidenceAdapter
  );


const result =
  service.process({

    id: "runtime-evidence-001",

    timestamp: Date.now(),

    payload: {
      source: "runtime",
      event: "decision-observed"
    }

  });


const success =
  result.evidenceId === "runtime-evidence-001"
  &&
  result.confidence >= 0
  &&
  !!result.level;


console.log(
  JSON.stringify(
    {
      test:
        "MCK-099.3.4.3 Runtime Intelligence Integration",

      success,

      evidenceId:
        result.evidenceId,

      confidence:
        result.confidence,

      level:
        result.level

    },
    null,
    2
  )
);


if (!success) {

  throw new Error(
    "Runtime intelligence integration failed"
  );

}