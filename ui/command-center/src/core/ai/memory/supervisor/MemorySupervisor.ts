import {
 MemoryHealthMonitor
} from "./MemoryHealthMonitor";

import {
 LearningCycleManager
} from "./LearningCycleManager";


export interface MemorySupervisorStatus {

 active:boolean;

 health:string;

 learning:string;

 lastCycle:number;

}


export class MemorySupervisor {


 private healthMonitor:
 MemoryHealthMonitor;


 private learningManager:
 LearningCycleManager;


 private started:boolean = false;


 private lastCycle:number = 0;



 constructor(){

  this.healthMonitor =
   new MemoryHealthMonitor();


  this.learningManager =
   new LearningCycleManager();

 }



 start(){

  this.started = true;

  this.lastCycle =
   Date.now();

 }



 inspect(){

  return this.healthMonitor.inspect();

 }



 evolve(){

  const result =
   this.learningManager.runCycle();


  this.lastCycle =
   Date.now();


  return result;

 }



 status()
 :
 MemorySupervisorStatus {


  return {

   active:this.started,

   health:
    this.healthMonitor.status(),

   learning:
    this.learningManager.status(),

   lastCycle:
    this.lastCycle

  };


 }



}


export const memorySupervisor =
 new MemorySupervisor();