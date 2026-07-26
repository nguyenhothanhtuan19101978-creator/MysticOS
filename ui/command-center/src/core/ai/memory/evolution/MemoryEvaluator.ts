import type {
 MemoryRecord
}
from "../MemoryRecord";


export class MemoryEvaluator {



 evaluate(
  memory:MemoryRecord
 ):number {



  let score = 0.5;



  score +=
   memory.importance * 0.3;



  score +=
   memory.confidence * 0.2;



  if(
   memory.category === "insight"
  ){

   score += 0.2;

  }


  return Math.min(
   1,
   Number(
    score.toFixed(3)
   )
  );


 }



}