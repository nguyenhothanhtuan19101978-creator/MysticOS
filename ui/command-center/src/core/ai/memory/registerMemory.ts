import {
 memoryService
}
from "./UnifiedMemoryService";



export function registerMemory(){


 memoryService.remember({


  id:
  "memory-001",


  agentId:
  "strategy-agent",


  category:
  "experience",


  source:
  "system",


  content:
  "Completed first strategy analysis task",


  importance:
  0.6,


  confidence:
  0.8,


  createdAt:
  Date.now(),


  updatedAt:
  Date.now()


 });


}