import {
  SpatialTemporalReasoningEvidenceAdapter
}
from "../SpatialTemporalReasoningEvidenceAdapter";


import type {
  SpatialTemporalPattern
}
from "../SpatialTemporalPattern";


export function runSpatialTemporalReasoningEvidenceTest(){


 const adapter =
   new SpatialTemporalReasoningEvidenceAdapter();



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
     "agent movement pattern",


   confidence:
     0.9,


   detectedAt:
     100

 };



 const evidence =
   adapter.fromPattern(pattern);



 return {

   success:

     evidence.type
       === "CHANGE_PATTERN"

     &&

     evidence.governance.mutationAllowed
       === false

 };

}