import {
 memoryStore
}
from "../MemoryStore";


import {
 MemoryDecisionPolicy
}
from "./MemoryDecisionPolicy";


import type {
 MemoryDecision
}
from "./MemoryDecision";



export class MemoryDecisionEngine {



 private policy =
  new MemoryDecisionPolicy();




 decide(

  agentId:string

 ):Map<string,MemoryDecision> {



  const memories =

   memoryStore
   .getByAgent(
    agentId
   );



  const decisions =
   new Map<string,MemoryDecision>();




  memories.forEach(

   memory => {


    decisions.set(

     memory.id,

     this.policy
     .decide(
      memory
     )

    );


   }

  );




  return decisions;



 }



}