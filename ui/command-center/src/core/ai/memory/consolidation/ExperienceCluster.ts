import type {
 MemoryRecord
}
from "../MemoryRecord";



export interface ExperienceCluster {


 key:string;


 memories:MemoryRecord[];


}



export class ExperienceClusterer {



 cluster(

  memories:MemoryRecord[]

 ):ExperienceCluster[] {



  const groups:
   Record<string,MemoryRecord[]>
   = {};



  for(
   const memory of memories
  ){


   const key =

    (
      typeof memory.content === "object" &&
      memory.content !== null &&
      "type" in memory.content &&
      typeof memory.content.type === "string"
        ? memory.content.type
        : undefined
    )

    ||

    memory.category;



   if(
    !groups[key]
   ){

    groups[key] = [];

   }



   groups[key].push(
    memory
   );


  }



  return Object.entries(
   groups
  )

  .map(
   ([key,items])=>({

    key,

    memories:items

   })

  );


 }



}
