import {
 OperationalWorkflowContext
} from "../WorkflowContext";


export class OperationalWorkflowEngine {


transition(

 context:OperationalWorkflowContext,

 next:any

){


 return {

    ...context,

    state:next

 };


}



canLock(

 context:OperationalWorkflowContext

){


 return (

 context.state==="VERIFIED"

 );


}



}
