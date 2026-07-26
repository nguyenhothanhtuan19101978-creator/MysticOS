import {
 memoryStore
}
from "../MemoryStore";


import type {
 MemoryRecord
}
from "../MemoryRecord";



class MemorySearch {



 search(

  agentId:string,

  keyword:string

 ):MemoryRecord[] {



  const memories =
   memoryStore
   .getByAgent(
    agentId
   );



  return memories.filter(

   memory =>

    String(
     memory.content
    )
    .toLowerCase()
    .includes(
     keyword.toLowerCase()
    )

  );


 }



}



export const memorySearch =
 new MemorySearch();