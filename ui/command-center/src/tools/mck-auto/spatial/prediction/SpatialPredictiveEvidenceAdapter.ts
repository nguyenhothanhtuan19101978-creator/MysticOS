import type {
  SpatialPredictionHypothesis
}
from "./SpatialPredictionHypothesis";


import type {
  SpatialPredictionProbabilityReport
}
from "./SpatialPredictionProbabilityReport";


import type {
  SpatialPredictiveEvidence
}
from "./SpatialPredictiveEvidence";


export class SpatialPredictiveEvidenceAdapter {


  create(
    hypothesis: SpatialPredictionHypothesis,

    report: SpatialPredictionProbabilityReport

  ): SpatialPredictiveEvidence {


    return {

      id:
        crypto.randomUUID(),


      type:
        "FUTURE_STATE_PREDICTION",


      hypothesisId:
        hypothesis.id,


      probabilityReportId:
        report.id,


      sourceEvidenceIds:
        hypothesis.evidenceIds,


      entityIds:
        hypothesis.predictedEntities.map(
          entity =>
            entity.entityId
        ),


      explanation:
        "Prediction generated from temporal pattern evidence and probability evaluation",


      confidence:
        report.confidence,


      createdAt:
        Date.now(),


      governance:{

        predictionVerified:false,


        actionAllowed:false,


        mutationAllowed:false

      }

    };

  }

}