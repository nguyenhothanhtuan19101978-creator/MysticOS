import {
 memoryService
}
from "./UnifiedMemoryService";


import type {
 MemoryRecord
}
from "./MemoryRecord";


import type {
 ExecutionResult
}
from "../execution/ExecutionResult";



class MemoryMigrationAdapter {



 remember(
  memory:MemoryRecord
 ){

  return memoryService.remember(
   memory
  );

 }



 recall(
  agentId:string
 ){

  return memoryService.recall(
   agentId
  );

 }



 learn(
  result:ExecutionResult
 ){

  return memoryService.learn(
   result
  );

 }



}



export const memoryMigrationAdapter =
 new MemoryMigrationAdapter();