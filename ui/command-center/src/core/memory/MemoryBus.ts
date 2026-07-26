import {
 memoryService
}
from "../ai/memory";



class MemoryBus {



 remember(

  source:string,

  key:string,

  value:unknown

 ):void {



  memoryService.addKnowledge(

   source,

   {

    key,

    value

   }

  );


 }



 recall(

  key:string

 ){


  return memoryService
   .recall(
    "system"
   )
   .filter(

    memory => {


     try {


      const data =
       JSON.parse(
        JSON.stringify(
         memory.content
        )
       );


      return data.key === key;


     } catch {


      return false;


     }


    }

   );


 }



}



export const memoryBus =
 new MemoryBus();