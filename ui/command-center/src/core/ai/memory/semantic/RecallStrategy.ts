import type {
 MemoryRecord
}
from "../MemoryRecord";


export interface RankedMemory
extends MemoryRecord {


 semanticScore:number;


 finalScore:number;


}



export class RecallStrategy {



 rank(

  memories:MemoryRecord[],

  scores:Map<string,number>

 ):RankedMemory[] {



  return memories

   .map(
    memory => {


     const semanticScore =
      scores.get(
       memory.id
      )
      ||0;



     const finalScore =

      semanticScore * 0.5

      +

      memory.importance * 0.3

      +

      memory.confidence * 0.2;



     return {

      ...memory,

      semanticScore,

      finalScore

     };


    }

   )

   .sort(

    (a,b)=>

     b.finalScore -
     a.finalScore

   );


 }


}