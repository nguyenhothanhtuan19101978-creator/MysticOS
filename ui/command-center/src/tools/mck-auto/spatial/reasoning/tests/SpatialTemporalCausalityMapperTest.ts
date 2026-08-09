import {
  SpatialTemporalCausalityMapper
}
from "../SpatialTemporalCausalityMapper";


import type {
  SpatialTemporalPattern
}
from "../SpatialTemporalPattern";


export function runSpatialTemporalCausalityMapperTest(){


 const mapper =
   new SpatialTemporalCausalityMapper();



 const patterns:
   SpatialTemporalPattern[] =
 [

  {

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
      "movement detected",


    confidence:
      0.9,


    detectedAt:
      100

  }

 ];



 const result =
   mapper.map(patterns);



 return {

   success:
     result.length === 1
     &&
     result[0].type
       === "PATTERN_INFLUENCES_TRANSITION"

 };

}