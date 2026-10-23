import {
 memoryMigrationAdapter
}
from "../memory/MemoryMigrationAdapter";


import type {
 ExecutionResult
}
from "../execution/ExecutionResult";



class LearningEngine {


 learn(
  result:ExecutionResult
 ){


  return memoryMigrationAdapter.learn(
   result
  );


 }


}



export const learningEngine =
 new LearningEngine();