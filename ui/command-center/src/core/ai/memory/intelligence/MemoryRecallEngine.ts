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


import {
 ContextAnalyzer
}
from "../semantic/ContextAnalyzer";


import {
 SemanticMatcher
}
from "../semantic/SemanticMatcher";


import {
 RecallStrategy
}
from "../semantic/RecallStrategy";



export class MemoryRecallEngine {



 private importanceScorer =
  new MemoryImportanceScorer();



 private contextAnalyzer =
  new ContextAnalyzer();



 private semanticMatcher =
  new SemanticMatcher();



 private recallStrategy =
  new RecallStrategy();




 recall(

  agentId:string,

  query?:string,

  semantic:boolean = true

 ):MemoryRecord[] {



  const memories =

   memoryStore
   .getByAgent(
    agentId
   );



  if(
   memories.length === 0
  ){

   return [];

  }




  /*
   Legacy keyword mode

   giữ tương thích
  */

  if(
   query &&
   !semantic
  ){

   return memories

    .filter(

     memory =>

      JSON.stringify(
       memory.content
      )
      .toLowerCase()
      .includes(
       query.toLowerCase()
      )

    )

    .map(

     memory => ({

      ...memory,

      importance:

       this.importanceScorer
       .score(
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




  /*
    Semantic Recall Mode
  */


  const context =

   this.contextAnalyzer
   .analyze(

    query || ""

   );



  const scores =
   new Map<string,number>();



  for(
   const memory of memories
  ){


   const score =

    this.semanticMatcher
    .match(

     memory,

     context.keywords

    );


   scores.set(

    memory.id,

    score

   );


  }




  const enrichedMemories =

   memories.map(

    memory => ({

     ...memory,

     importance:

      this.importanceScorer
      .score(
       memory
      )

    })

   );





  return this.recallStrategy
   .rank(

    enrichedMemories,

    scores

   );


 }



}