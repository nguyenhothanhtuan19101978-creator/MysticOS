import {
 OperationalWorkflowEngine
} from "../engine/OperationalWorkflowEngine";


export class AssignmentWorkflow {


constructor(

 private engine:OperationalWorkflowEngine

){}



create(

 context:any

){

 return this.engine.transition(

 context,

 "ASSIGNMENT_CREATED"

 );

}


validate(

 context:any

){

 return this.engine.transition(

 context,

 "ASSIGNMENT_VALIDATED"

 );

}



}
