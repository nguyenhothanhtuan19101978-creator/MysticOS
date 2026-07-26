import type {
 MemoryRecord
}
from "../MemoryRecord";



export class SemanticMatcher {



 match(

  memory:MemoryRecord,

  keywords:string[]

 ):number {



  const text =

   JSON.stringify(
    memory.content
   )

   .toLowerCase();



  let matches = 0;



  for(
   const keyword of keywords
  ){

   if(
    text.includes(
     keyword
    )
   ){

    matches++;

   }

  }



  if(
   keywords.length === 0
  ){

   return 0;

  }



  return Number(

   (
    matches /
    keywords.length

   )
   .toFixed(3)

  );


 }


}