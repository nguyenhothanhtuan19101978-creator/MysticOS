import type {
 MemoryRecord
}
from "../MemoryRecord";


import type {
 InsightPattern
}
from "./InsightPattern";



export class InsightGenerator {



 generate(

  agentId:string,

  pattern:InsightPattern

 ):MemoryRecord {



  return {


   id:

    `insight-${Date.now()}`,



   agentId,



   category:

    "insight",



   source:

    "system",



   content:

    {

     pattern,

     generatedBy:

      "InsightGenerationLayer"

    },



   importance:

    1,



   confidence:

    pattern.confidence,



   createdAt:

    Date.now(),



   updatedAt:

    Date.now()


  };



 }


}