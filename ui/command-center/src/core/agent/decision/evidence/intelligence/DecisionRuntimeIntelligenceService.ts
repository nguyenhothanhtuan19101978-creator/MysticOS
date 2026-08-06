import type { DecisionRuntimeEvidence }
from "../runtime/DecisionRuntimeEvidence";

import type { DecisionEvidenceRecord }
from "../DecisionEvidenceRecord";

import type { DecisionEvidenceConfidenceSignal }
from "./DecisionEvidenceConfidenceSignal";

import type { DecisionEvidencePatternAnalyzer }
from "./DecisionEvidencePatternAnalyzer";

import type { DecisionEvidenceConfidenceAdapter }
from "./DecisionEvidenceConfidenceAdapter";

import type { DecisionEvidenceIntelligencePipeline }
from "./DecisionEvidenceIntelligencePipeline";


export class DecisionRuntimeIntelligenceService
  implements DecisionEvidenceIntelligencePipeline {


  private readonly analyzer:
    DecisionEvidencePatternAnalyzer;


  private readonly confidenceAdapter:
    DecisionEvidenceConfidenceAdapter;


  constructor(
    analyzer: DecisionEvidencePatternAnalyzer,
    confidenceAdapter: DecisionEvidenceConfidenceAdapter
  ) {

    this.analyzer = analyzer;

    this.confidenceAdapter = confidenceAdapter;

  }


  process(
    evidence: DecisionRuntimeEvidence
  ): DecisionEvidenceConfidenceSignal {


    const record:
      DecisionEvidenceRecord = {

      id: evidence.id,

      source: "runtime",

      timestamp: evidence.timestamp,

      payload: evidence.payload

    };


    const intelligence =
      this.analyzer.analyze(record);


    return this.confidenceAdapter.adapt(
      intelligence
    );

  }

}