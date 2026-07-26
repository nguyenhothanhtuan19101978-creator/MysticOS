import type {
 MemoryRecord
}
from "./MemoryRecord";


class MemoryStore {


 private memories:MemoryRecord[] = [];



 add(
  memory:MemoryRecord
 ){

  this.memories.push(
   memory
  );

 }



 getByAgent(
  agentId:string
 ){

  return this.memories.filter(
   memory =>
    memory.agentId === agentId
  );

 }



 getAll(){

  return this.memories;

 }



 find(
  predicate:
  (memory:MemoryRecord)=>boolean
 ){

  return this.memories.filter(
   predicate
  );

 }



}



export const memoryStore =
 new MemoryStore();