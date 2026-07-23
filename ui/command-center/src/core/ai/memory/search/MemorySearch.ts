import {
 memoryStore
} from "../MemoryStore";


import type {
 Memory
} from "../Memory";



class MemorySearch {



 search(

  agentId:string,

  keyword:string

 ):Memory[] {



  const memories =
   memoryStore
   .getByAgent(
    agentId
   );



  return memories.filter(
   memory =>

    memory.content
    .toLowerCase()
    .includes(
     keyword.toLowerCase()
    )

  );


 }



}



export const memorySearch =
 new MemorySearch();