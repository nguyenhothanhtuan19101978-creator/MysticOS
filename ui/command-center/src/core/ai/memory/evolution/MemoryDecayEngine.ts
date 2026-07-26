import type {
 MemoryRecord
}
from "../MemoryRecord";


export class MemoryDecayEngine {



 decay(
  memory:MemoryRecord
 ):MemoryRecord {



  const age =

   Date.now()
   -
   memory.createdAt;



  const days =

   age /
   (
    1000 *
    60 *
    60 *
    24
   );



  if(
   days < 30
  ){

   return memory;

  }



  return {


   ...memory,


   confidence:

    Math.max(
     0,
     Number(
      (
       memory.confidence
       -
       0.01
      )
      .toFixed(3)
     )
    ),


   updatedAt:
    Date.now()


  };


 }



}