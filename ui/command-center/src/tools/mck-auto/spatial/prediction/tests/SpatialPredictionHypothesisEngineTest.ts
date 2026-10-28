import {
  SpatialPredictionHypothesisEngine
}
from "../SpatialPredictionHypothesisEngine";


import type {
  SpatialTemporalPattern
}
from "../../reasoning/SpatialTemporalPattern";


export function runSpatialPredictionHypothesisEngineTest(){


 const engine =
   new SpatialPredictionHypothesisEngine();



 const pattern:
 SpatialTemporalPattern = {

   id:"pattern-001",

   type:"MOVEMENT_SEQUENCE",

   entityId:"agent-001",

   observations:[

    {
      timestamp:100,

      position:{
        x:10,
        y:20
      }

    }

   ],


   description:
    "movement trend",


   confidence:
    0.9,


   detectedAt:
    100

 };



 const result =
   engine.generate(
     "state-current",
     [pattern],
     Date.now()+10000
   );


 return {

   success:

    result.predictedEntities.length === 1

    &&

    result.confidence > 0

 };

}