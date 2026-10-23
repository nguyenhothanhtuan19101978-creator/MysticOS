import type {
 MemoryRecord
}
from "../MemoryRecord";


import type {
 InsightPattern
}
from "./InsightPattern";



export class InsightAnalyzer {



 analyze(

  memories:MemoryRecord[]

 ):InsightPattern {



  const frequency =
   memories.length;



  const confidence =

   memories.reduce(

    (sum,memory)=>

     sum + memory.confidence,

    0

   )

   /

   Math.max(
    1,
    memories.length
   );




  return {


   topic:
    "derived-knowledge",


   frequency,


   confidence:
    Number(
     confidence.toFixed(3)
    ),


   summary:

    `Detected ${frequency} related knowledge memories`


  };



 }


}