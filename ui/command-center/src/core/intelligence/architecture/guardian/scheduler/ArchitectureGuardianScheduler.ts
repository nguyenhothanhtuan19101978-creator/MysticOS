/**
 * MCK-ARCHITECTURE-GUARDIAN-003
 *
 * Autonomous Scheduler
 *
 */


import {
 MCKArchitectureGuardianRuntime
}
from "../runtime/MCKArchitectureGuardianRuntime";



export class ArchitectureGuardianScheduler {



 private runtime:
   MCKArchitectureGuardianRuntime;



 private interval?:NodeJS.Timeout;



 constructor(){


   this.runtime =
    new MCKArchitectureGuardianRuntime();


 }



 start(

   milliseconds:number = 3600000

 ){



   this.interval =
     setInterval(

       ()=>{

        this.runtime.execute();

       },

       milliseconds

     );


 }




 stop(){


   if(this.interval){

    clearInterval(
      this.interval
    );

   }


 }


}