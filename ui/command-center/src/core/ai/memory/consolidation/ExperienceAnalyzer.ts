import type {
 MemoryRecord
}
from "../MemoryRecord";



export interface ExperiencePattern {


 count:number;


 confidence:number;


 topics:string[];


}



export class ExperienceAnalyzer {



 analyze(

  memories:MemoryRecord[]

 ):ExperiencePattern {



  const topics =
   memories.map(

    memory =>

     memory.category

   );



  const confidence =

   memories.reduce(

    (sum,memory)=>

     sum + memory.confidence,

    0

   )

   /

   memories.length;



  return {


   count:
    memories.length,


   confidence:
    Number(
     confidence.toFixed(3)
    ),


   topics

  };


 }



}