import type {
 MemoryRecord
}
from "../MemoryRecord";



interface KnowledgePattern {
    confidence?: number;
}

export class KnowledgeExtractor {



 extract(

  agentId:string,

  pattern: KnowledgePattern

 ):MemoryRecord {



  return {


   id:
    `knowledge-${Date.now()}`,



   agentId,


   category:
    "knowledge",



   source:
    "system",



   content:{

    derivedFrom:
     "experience",

    pattern

   },



   importance:
    0.7,



   confidence:
    pattern.confidence || 0.5,



   createdAt:
    Date.now(),



   updatedAt:
    Date.now()


  };


 }



}