import {
 memoryStore
}
from "../MemoryStore";


import type {
 MemoryRecord
}
from "../MemoryRecord";


import {
 MemoryImportanceScorer
}
from "./MemoryImportanceScorer";



export class MemoryRecallEngine {


 private scorer =
  new MemoryImportanceScorer();



 recall(

  agentId:string,

  keyword?:string

 ):MemoryRecord[] {



  let memories =
   memoryStore
   .getByAgent(
    agentId
   );



  if(keyword){

   memories =
    memories.filter(

     memory =>

      JSON.stringify(
       memory.content
      )
      .toLowerCase()
      .includes(
       keyword.toLowerCase()
      )

    );

  }



  return memories

   .map(
    memory => ({

     ...memory,

     importance:
      this.scorer.score(
       memory
      )

    })
   )

   .sort(

    (a,b)=>

     b.importance -
     a.importance

   );


 }


}