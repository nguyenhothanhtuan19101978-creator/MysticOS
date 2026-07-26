import {
 taskQueue
}
from "../tasks/TaskQueue";


import {
 agentExecutor
}
from "./AgentExecutor";


import {
 memoryService
}
from "../memory";



class ExecutionEngine {



 run(){


  const task =
   taskQueue
   .getAll()
   .find(
    t =>
    t.status==="assigned"
   );



  if(!task){

   console.log(
    "No assigned task"
   );

   return;

  }



  if(!task.assignedAgent){

   return;

  }



  const result =
   agentExecutor.execute(

    task,

    task.assignedAgent

   );



  console.log(
   "✅ Execution Result:",
   result
  );


  memoryService.learn(
   result
  );


 }



}



export const executionEngine =
 new ExecutionEngine();