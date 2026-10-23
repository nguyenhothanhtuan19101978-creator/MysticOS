import type {
 Trigger
} from "./Trigger";


class TriggerEngine {


 private triggers:
 Trigger[] = [];



 register(
  trigger:Trigger
 ){

  this.triggers.push(
   trigger
  );


  console.log(
   "⚡ Trigger Registered:",
   trigger.name
  );

 }



 evaluate(
 _context:Record<string,unknown>
){
        void _context;

 return this.triggers.filter(

  trigger =>

  trigger.enabled

 );

}



 getAll(){

  return this.triggers;

 }



}



export const triggerEngine =
 new TriggerEngine();