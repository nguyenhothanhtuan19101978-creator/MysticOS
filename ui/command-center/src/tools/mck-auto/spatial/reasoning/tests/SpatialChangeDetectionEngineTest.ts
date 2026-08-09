import { SpatialChangeDetectionEngine }
from "../SpatialChangeDetectionEngine";

import type {
 SpatialTemporalState
}
from "../SpatialTemporalState";


export function runSpatialChangeDetectionTest(){

 const engine =
   new SpatialChangeDetectionEngine();


 const before: SpatialTemporalState = {

   id:"before",

   timestamp:1,

   worldSnapshotId:"world",

   entities:[
     {
       id:"agent-1",
       type:"agent",
       position:{
         x:0,
         y:0
       }
     }
   ],

   environment:{
     properties:{}
   },

   confidence:1
 };


 const after: SpatialTemporalState = {

   id:"after",

   timestamp:2,

   worldSnapshotId:"world",

   entities:[
     {
       id:"agent-1",
       type:"agent",
       position:{
         x:10,
         y:5
       }
     }
   ],

   environment:{
     properties:{}
   },

   confidence:1
 };


 const result =
   engine.detect(before, after);


 return {

   success:
     result.changes.length === 1
     &&
     result.changes[0].type
       === "ENTITY_MOVED"

 };
}