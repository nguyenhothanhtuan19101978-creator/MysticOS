export interface Memory {

 id:string;

 type:
 "system"
 |"decision"
 |"knowledge";

 content:string;

 timestamp:number;

}


class MemoryCore {


 private memories:Memory[]=[];


 remember(
 memory:Memory
 ){

  this.memories.push(memory);

 }


 recall(){

  return this.memories;

 }

}


export const memoryCore =
 new MemoryCore();