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

    (memory.content as any)?.type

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