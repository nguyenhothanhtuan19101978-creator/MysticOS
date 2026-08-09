import {
  SpatialTemporalPatternAnalyzer
}
from "../SpatialTemporalPatternAnalyzer";


import type {
  SpatialTemporalChange
}
from "../SpatialTemporalChange";


export function runSpatialTemporalPatternAnalyzerTest(){


 const analyzer =
   new SpatialTemporalPatternAnalyzer();



 const changes:
   SpatialTemporalChange[] =
 [

  {

    id:"change-1",

    sourceStateId:"state-1",

    targetStateId:"state-2",

    timestamp:100,


    confidence:0.9,


    changes:[

      {

        type:"ENTITY_MOVED",

        entityId:"agent-1",

        currentValue:{
          x:10,
          y:20
        }

      }

    ]

  }

 ];



 const result =
   analyzer.analyze(
     changes
   );


 return {

   success:
     result.length === 1
     &&
     result[0].type
       === "MOVEMENT_SEQUENCE"

 };

}