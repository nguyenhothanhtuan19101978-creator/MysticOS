import type {
 MemoryRecord
}
from "./MemoryRecord";



export class KnowledgeProcessor {



 create(
  agentId:string,
  content: unknown
 ):MemoryRecord{


  return {


   id:
   `knowledge-${Date.now()}`,


   agentId,


   category:
   "knowledge",


   source:
   "external",


   content,


   importance:
   0.8,


   confidence:
   0.8,


   createdAt:
   Date.now(),


   updatedAt:
   Date.now()


  };


 }



}
