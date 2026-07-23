import type {
 Memory
} from "./Memory";



class MemoryStore {


 private memories:
 Memory[]=[];



 add(
  memory:Memory
 ){

  this.memories.push(
   memory
  );


  console.log(
   "🧠 Memory Stored:",
   memory.content
  );

 }



 getByAgent(
  agentId:string
 ){

  return this.memories
   .filter(
    m =>
    m.agentId===agentId
   );

 }



 getAll(){

  return this.memories;

 }



}



export const memoryStore =
 new MemoryStore();