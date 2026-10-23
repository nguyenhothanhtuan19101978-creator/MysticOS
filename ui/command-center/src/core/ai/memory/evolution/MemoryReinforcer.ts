import type {
 MemoryRecord
}
from "../MemoryRecord";


export class MemoryReinforcer {



 reinforce(
  memory:MemoryRecord
 ):MemoryRecord {



  return {


   ...memory,


   confidence:

    Math.min(
     1,
     Number(
      (
       memory.confidence
       +
       0.05
      )
      .toFixed(3)
     )
    ),


   importance:

    Math.min(
     1,
     Number(
      (
       memory.importance
       +
       0.03
      )
      .toFixed(3)
     )
    ),


   updatedAt:
    Date.now()


  };


 }



}