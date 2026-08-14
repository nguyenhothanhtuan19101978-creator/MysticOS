import {
 OperationalWorkflowEngine
} from "../engine/OperationalWorkflowEngine";


const engine =
new OperationalWorkflowEngine();


const result =
engine.transition(

{

 date:"2026-08-18",

 state:"ATTENDANCE_READY",

 routeCount:10,

 verifiedCount:0

},

"ASSIGNMENT_CREATED"

);


if(result.state!=="ASSIGNMENT_CREATED"){

 throw new Error(
 "Workflow failed"
 );

}


console.log(
"Operational Workflow PASS"
);

