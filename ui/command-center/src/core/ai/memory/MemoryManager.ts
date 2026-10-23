import {
 memoryMigrationAdapter
}
from "./MemoryMigrationAdapter";


import type {
 Memory
}
from "./Memory";


import type {
 MemoryRecord
}
from "./MemoryRecord";



class MemoryManager {


 remember(
  memory:Memory
 ){


  const record:MemoryRecord = {


   id:
   memory.id,


   agentId:
   memory.agentId,


   category:
   "experience",


   source:
   "agent",


   content:
   memory.content,


   importance:
   0.5,


   confidence:
   0.7,


   createdAt:
   Date.now(),


   updatedAt:
   Date.now()


  };


  return memoryMigrationAdapter.remember(
   record
  );


 }



 recall(
  agentId:string
 ){

  return memoryMigrationAdapter.recall(
   agentId
  );

 }


}



export const memoryManager =
 new MemoryManager();