import {
  SpatialPredictionProbabilityEngine
}
from "../SpatialPredictionProbabilityEngine";


import type {
  SpatialPredictionHypothesis
}
from "../SpatialPredictionHypothesis";


export function runSpatialPredictionProbabilityEngineTest(){


 const engine =
   new SpatialPredictionProbabilityEngine();


 const hypothesis:
 SpatialPredictionHypothesis = {

   id:"hypothesis-001",

   sourceStateId:
    "state-001",


   targetFutureTimestamp:
    Date.now()+1000,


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


 const result =
   engine.evaluate(
     hypothesis
   );


 return {

   success:

     result.probability > 0

     &&

     result.governance.autonomousActionAllowed
       === false

 };

}