import {
  SpatialPredictiveEvidenceAdapter
}
from "../SpatialPredictiveEvidenceAdapter";


import type {
  SpatialPredictionHypothesis
}
from "../SpatialPredictionHypothesis";


import type {
  SpatialPredictionProbabilityReport
}
from "../SpatialPredictionProbabilityReport";


export function runSpatialPredictiveEvidenceTest(){


 const adapter =
   new SpatialPredictiveEvidenceAdapter();


 const hypothesis:
 SpatialPredictionHypothesis = {

   id:"hypothesis-001",

   sourceStateId:"state-001",

   targetFutureTimestamp:
     Date.now()+10000,


   predictedEntities:[

    {
      entityId:"agent-001",

      probability:0.8

    }

   ],


   evidenceIds:[
     "pattern-001"
   ],


   confidence:0.8,


   createdAt:
     Date.now()

 };


 const report:
 SpatialPredictionProbabilityReport = {

   id:"report-001",

   hypothesisId:
     hypothesis.id,


   probability:0.8,


   confidence:0.8,


   evidenceCount:1,


   evaluationSummary:
     "valid",


   evaluatedAt:
     Date.now(),


   governance:{

    predictionAllowed:true,

    autonomousActionAllowed:false

   }

 };


 const evidence =
   adapter.create(
     hypothesis,
     report
   );


 return {

   success:

    evidence.type
      === "FUTURE_STATE_PREDICTION"

    &&

    evidence.governance.actionAllowed
      === false

 };

}