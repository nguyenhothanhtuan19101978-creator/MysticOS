import type {
 MemoryRecord
}
from "../MemoryRecord";



export class MemoryConsolidator {



 consolidate(

  memories:MemoryRecord[]

 ):MemoryRecord | null {



  if(
   memories.length === 0
  ){

   return null;

  }



  const latest =
   memories
   .sort(

    (a,b)=>
     b.createdAt -
     a.createdAt

   )[0];



  return {

   ...latest,

   category:
    "knowledge",

   confidence:
    Math.min(

     1,

     latest.confidence + 0.1

    ),

   updatedAt:
    Date.now()

  };


 }



}