import type {
 MemoryRecord
}
from "./MemoryRecord";



export class InsightProcessor {



 create(
  agentId:string,
  insight: unknown
 ):MemoryRecord{


  return {


   id:
   `insight-${Date.now()}`,


   agentId,


   category:
   "insight",


   source:
   "system",


   content:
   insight,


   importance:
   1,


   confidence:
   0.9,


   createdAt:
   Date.now(),


   updatedAt:
   Date.now()


  };


 }



}
