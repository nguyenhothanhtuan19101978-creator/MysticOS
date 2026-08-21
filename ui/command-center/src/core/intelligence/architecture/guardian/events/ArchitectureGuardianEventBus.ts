/**
 * MCK-ARCHITECTURE-GUARDIAN-003
 *
 * Architecture Intelligence Event Bus
 *
 */


export type ArchitectureGuardianEvent = {


 type:
   | "DISCOVERY_COMPLETE"
   | "DRIFT_DETECTED"
   | "CONSTITUTION_VIOLATION"
   | "REPAIR_RECOMMENDATION";



 payload:any;


 timestamp:string;


};



export class ArchitectureGuardianEventBus {



 private listeners:
   Array<
    (
     event:ArchitectureGuardianEvent
    )=>void
   > = [];




 subscribe(
   listener:
   (
    event:ArchitectureGuardianEvent
   )=>void
 ){


   this.listeners.push(
     listener
   );


 }




 emit(
   event:
   ArchitectureGuardianEvent
 ){


   for(
    const listener
    of this.listeners
   ){

     listener(event);

   }


 }



}