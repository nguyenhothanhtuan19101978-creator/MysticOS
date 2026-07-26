import type {
 MemoryRecord
}
from "../MemoryRecord";



export class MemoryImportanceScorer {



 score(
  memory:MemoryRecord
 ):number {


  let score = 0.5;



  if(
   memory.category === "insight"
  ){

   score += 0.3;

  }



  if(
   memory.category === "knowledge"
  ){

   score += 0.2;

  }



  score +=
   memory.confidence * 0.2;



  const age =
   Date.now()
   -
   memory.createdAt;



  const days =
   age /
   (1000 * 60 * 60 * 24);



  if(
   days < 7
  ){

   score += 0.1;

  }



  return Math.min(
   1,
   Number(score.toFixed(3))
  );


 }



}