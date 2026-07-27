export interface MemoryHealthStatus {

 healthy:boolean;

 score:number;

 checkedAt:number;

}


export class MemoryHealthMonitor {


 private lastCheck:number = 0;


 private score:number = 100;



 inspect()
 :
 MemoryHealthStatus {


  this.lastCheck =
   Date.now();


  return {

   healthy:
    this.score >= 70,

   score:
    this.score,

   checkedAt:
    this.lastCheck

  };

 }



 status()
 :
 string {

  return this.score >= 70
   ? "healthy"
   : "degraded";

 }



}


export const memoryHealthMonitor =
 new MemoryHealthMonitor();