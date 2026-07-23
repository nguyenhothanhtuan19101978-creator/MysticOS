import type {
 Task
} from "./Task";



class TaskQueue {


 private tasks:Task[]=[];



 add(
  task:Task
 ){

  this.tasks.push(task);


  console.log(
   "📌 Task Added:",
   task.title
  );

 }



 getNext(){

  return this.tasks
   .find(
    t=>t.status==="pending"
   );

 }



 getAll(){

  return this.tasks;

 }



}



export const taskQueue =
 new TaskQueue();