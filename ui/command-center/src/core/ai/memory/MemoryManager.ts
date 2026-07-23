import {
 memoryStore
} from "./MemoryStore";



import type {
 Memory
} from "./Memory";



class MemoryManager {



 remember(
  memory:Memory
 ){

  memoryStore.add(
   memory
  );

 }



 recall(
  agentId:string
 ){

  return memoryStore
   .getByAgent(
    agentId
   );

 }



}



export const memoryManager =
 new MemoryManager();