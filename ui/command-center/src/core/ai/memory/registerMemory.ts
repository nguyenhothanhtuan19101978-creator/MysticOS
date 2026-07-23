import {
 memoryManager
} from "./MemoryManager";



export function registerMemory(){


 memoryManager.remember({

  id:"memory-001",

  agentId:
  "strategy-agent",

  type:
  "experience",

  content:
  "Completed first strategy analysis task",

  timestamp:
  Date.now()

 });


}