import type {
 ExecutionResult
}
from "../execution/ExecutionResult";


import type {
 MemoryRecord
}
from "./MemoryRecord";



export class ExperienceProcessor {


 process(
  result:ExecutionResult
 ):MemoryRecord{


  return {


   id:
   `experience-${Date.now()}`,


   agentId:
   result.agentId,


   category:
   "experience",


   source:
   "execution",


   content:
   result,


   importance:
   0.5,


   confidence:
   0.7,


   createdAt:
   Date.now(),


   updatedAt:
   Date.now()


  };


 }


}