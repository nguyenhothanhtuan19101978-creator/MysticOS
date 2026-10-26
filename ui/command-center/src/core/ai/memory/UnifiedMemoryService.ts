import type { MemoryRecord } from "./MemoryRecord";
import {
 memoryStore
}
from "./MemoryStore";


import {
 ExperienceProcessor
}
from "./ExperienceProcessor";


import {
 KnowledgeProcessor
}
from "./KnowledgeProcessor";


import {
 InsightProcessor
}
from "./InsightProcessor";


import type {
 ExecutionResult
}
from "../execution/ExecutionResult";



class UnifiedMemoryService {

 getAll(){
  return memoryStore.getAll();
 }


 private experience =
  new ExperienceProcessor();


 private knowledge =
  new KnowledgeProcessor();


 private insight =
  new InsightProcessor();



 remember(
  memory: MemoryRecord
 ){

  memoryStore.add(
   memory
  );

 }



 learn(
  result:ExecutionResult
 ){

  const memory =
   this.experience.process(
    result
   );


  this.remember(
   memory
  );


  return memory;

 }



 addKnowledge(
  agentId:string,
  content: unknown
 ){

  const memory =
   this.knowledge.create(
    agentId,
    content
   );


  this.remember(
   memory
  );


  return memory;

 }



 addInsight(
  agentId:string,
  insight: unknown
 ){

  const memory =
   this.insight.create(
    agentId,
    insight
   );


  this.remember(
   memory
  );


  return memory;

 }



 recall(
  agentId:string
 ){

  return memoryStore.getByAgent(
   agentId
  );

 }



}



export const memoryService =
 new UnifiedMemoryService();
export const unifiedMemoryService = memoryService;
