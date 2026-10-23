import type {
 MemoryRecord
}
from "../MemoryRecord";


import type {
 MemoryDecision
}
from "./MemoryDecision";



export class MemoryDecisionPolicy {



 decide(
  memory:MemoryRecord
 ):MemoryDecision {



  if(
   memory.confidence >= 0.85
   &&
   memory.importance >= 0.8
  ){

   return {


    action:
     "REINFORCE",


    reason:
     "High value memory",


    confidence:
     0.9


   };

  }




  if(
   memory.confidence < 0.4
  ){

   return {


    action:
     "DECAY",


    reason:
     "Low confidence memory",


    confidence:
     0.7


   };

  }




  if(
   memory.category === "knowledge"
   &&
   memory.confidence > 0.75
  ){

   return {


    action:
     "PROMOTE",


    reason:
     "Knowledge candidate for insight",


    confidence:
     0.8


   };

  }




  return {


   action:
    "IGNORE",


   reason:
    "No evolution required",


   confidence:
    0.5


  };


 }



}