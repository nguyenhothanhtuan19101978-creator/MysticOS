import {
 memoryStore
}
from "../MemoryStore";


import type {
 MemoryRecord
}
from "../MemoryRecord";


import {
 ExperienceClusterer
}
from "./ExperienceCluster";


import {
 ExperienceAnalyzer
}
from "./ExperienceAnalyzer";


import {
 KnowledgeExtractor
}
from "./KnowledgeExtractor";



export class ConsolidationEngine {



 private clusterer =
  new ExperienceClusterer();



 private analyzer =
  new ExperienceAnalyzer();



 private extractor =
  new KnowledgeExtractor();




 consolidate(

  agentId:string

 ):MemoryRecord[] {



  const experiences =

   memoryStore
   .getByAgent(
    agentId
   )

   .filter(

    memory =>

     memory.category === "experience"

   );




  if(
   experiences.length === 0
  ){

   return [];

  }




  const clusters =

   this.clusterer
   .cluster(
    experiences
   );



  const knowledgeRecords:

   MemoryRecord[] = [];





  for(
   const cluster of clusters
  ){



   const pattern =

    this.analyzer
    .analyze(

     cluster.memories

    );



   const knowledge =

    this.extractor
    .extract(

     agentId,

     pattern

    );



   memoryStore.add(
    knowledge
   );



   knowledgeRecords.push(
    knowledge
   );


  }




  return knowledgeRecords;



 }



}