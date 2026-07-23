import {
 memoryManager
} from "../memory/MemoryManager";


import {
 experienceAnalyzer
}
from "./ExperienceAnalyzer";


import type {
 ExecutionResult
} from "../execution/ExecutionResult";



class LearningEngine {



 learn(
  result:ExecutionResult
 ){


  const experience =
   experienceAnalyzer
   .analyze(
    result
   );



  memoryManager.remember({

   id:
   `memory-${Date.now()}`,


   agentId:
   result.agentId,


   type:
   experience.type,


   content:
   experience.content,


   timestamp:
   experience.timestamp


  });



  console.log(
   "🧠 Learning Completed"
  );


 }



}



export const learningEngine =
 new LearningEngine();