/**
 * MCK-ARCHITECTURE-GUARDIAN-003
 *
 * Autonomous Architecture Guardian Runtime
 *
 */


import {
  MCKArchitectureGuardian002
}
from "../MCKArchitectureGuardian002";



export interface GuardianRuntimeState {


  running:boolean;


  lastExecution?:string;


  executionCount:number;


}



export class MCKArchitectureGuardianRuntime {



 private guardian:
   MCKArchitectureGuardian002;



 private state:
   GuardianRuntimeState;



 constructor(){


   this.guardian =
     new MCKArchitectureGuardian002();


   this.state = {

     running:false,

     executionCount:0

   };


 }



 start(){


   this.state.running = true;


   console.log(`

=====================================

MCK-ARCHITECTURE-GUARDIAN-003

RUNTIME STARTED

=====================================

`);


   this.execute();


 }



 execute(){



   const result =
     this.guardian.run();



   this.state.lastExecution =
     new Date()
     .toISOString();



   this.state.executionCount++;



   return result;


 }




 getState(){


   return this.state;


 }




 stop(){


   this.state.running = false;


 }


}