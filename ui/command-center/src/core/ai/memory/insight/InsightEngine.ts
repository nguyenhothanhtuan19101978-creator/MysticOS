import {
 memoryStore
}
from "../MemoryStore";


import type {
 MemoryRecord
}
from "../MemoryRecord";


import {
 InsightAnalyzer
}
from "./InsightAnalyzer";


import {
 InsightGenerator
}
from "./InsightGenerator";



export class InsightEngine {



 private analyzer =
  new InsightAnalyzer();



 private generator =
  new InsightGenerator();




 generate(

  agentId:string

 ):MemoryRecord[] {



  const knowledge =

   memoryStore
   .getByAgent(
    agentId
   )

   .filter(

    memory =>

     memory.category === "knowledge"

   );




  if(
   knowledge.length === 0
  ){

   return [];

  }




  const pattern =

   this.analyzer
   .analyze(

    knowledge

   );




  const insight =

   this.generator
   .generate(

    agentId,

    pattern

   );




  memoryStore.add(

   insight

  );




  return [

   insight

  ];



 }



}