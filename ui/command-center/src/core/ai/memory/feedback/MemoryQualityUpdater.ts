import type {
 MemoryRecord
}
from "../MemoryRecord";


import type {
 MemoryFeedback
}
from "./MemoryFeedback";



export class MemoryQualityUpdater {



 update(

  memory:MemoryRecord,

  feedback:MemoryFeedback

 ):MemoryRecord {



  let confidence =
   memory.confidence;



  let importance =
   memory.importance;



  if(
   feedback.success
  ){

   confidence +=
    feedback.score * 0.1;


   importance +=
    feedback.score * 0.05;

  }



  return {


   ...memory,


   confidence:
    Math.min(
     1,
     Number(
      confidence.toFixed(3)
     )
    ),


   importance:
    Math.min(
     1,
     Number(
      importance.toFixed(3)
     )
    ),


   updatedAt:
    Date.now()


  };


 }



}