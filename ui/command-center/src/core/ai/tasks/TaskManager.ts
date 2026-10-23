import {
 taskQueue
} from "./TaskQueue";


import type {
 Task
} from "./Task";



class TaskManager {



 create(
  task:Task
 ){

  taskQueue.add(
   task
  );


 }



 assign(
  taskId:string,
  agentId:string
 ){

  const task =
   taskQueue
   .getAll()
   .find(
    t=>t.id===taskId
   );



  if(!task){

   return false;

  }



  task.assignedAgent =
   agentId;



  task.status =
   "assigned";



  console.log(
   "🤖 Task Assigned:",
   agentId
  );



  return true;

 }



}



export const taskManager =
 new TaskManager();