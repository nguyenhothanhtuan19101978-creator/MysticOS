import {
 OperationalWorkflowEngine
} from "../engine/OperationalWorkflowEngine";


export class AttendanceReconciliationWorkflow {


constructor(

 private engine:OperationalWorkflowEngine

){}



verify(

 context:any

){

 return this.engine.transition(

 context,

 "VERIFIED"

 );

}


lock(

 context:any

){

 if(!this.engine.canLock(context)){

   throw new Error(
   "Workflow not ready for lock"
   );

 }


 return this.engine.transition(

 context,

 "LOCKED"

 );

}



}
