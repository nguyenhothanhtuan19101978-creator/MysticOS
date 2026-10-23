import type {
  SpatialPredictionHypothesis
}
from "./SpatialPredictionHypothesis";


import type {
  SpatialPredictionProbabilityReport
}
from "./SpatialPredictionProbabilityReport";


export class SpatialPredictionProbabilityEngine {


  evaluate(
    hypothesis: SpatialPredictionHypothesis
  ): SpatialPredictionProbabilityReport {


    const evidenceFactor =
      Math.min(
        hypothesis.evidenceIds.length / 5,
        1
      );


    const probability =
      Math.min(
        (
          hypothesis.confidence
          +
          evidenceFactor
        ) / 2,
        1
      );


    return {

      id:
        crypto.randomUUID(),


      hypothesisId:
        hypothesis.id,


      probability,


      confidence:
        hypothesis.confidence,


      evidenceCount:
        hypothesis.evidenceIds.length,


      evaluationSummary:
        "Prediction probability evaluated from evidence and confidence",


      evaluatedAt:
        Date.now(),


      governance:{

        predictionAllowed:true,


        autonomousActionAllowed:false

      }

    };

  }

}