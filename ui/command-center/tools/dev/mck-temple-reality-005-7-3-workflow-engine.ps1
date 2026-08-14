Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-005.7.3"
Write-Host " Operational Reality Workflow Engine"
Write-Host "======================================="


$root="src/core/reality/operational"


$folders=@(
"$root/workflow",
"$root/workflow/engine",
"$root/workflow/state",
"$root/workflow/tests"
)


foreach($folder in $folders){

    if(!(Test-Path $folder)){

        New-Item `
        -ItemType Directory `
        -Path $folder `
        -Force | Out-Null

    }

}


Write-Host "[1/5] Workflow structure created"



@'
export type OperationalWorkflowState =

| "ATTENDANCE_READY"

| "ASSIGNMENT_CREATED"

| "ASSIGNMENT_VALIDATED"

| "OPERATING"

| "VERIFIED"

| "LOCKED";


'@ |
Out-File `
"$root/workflow/state/OperationalWorkflowState.ts" `
-Encoding utf8



@'
import {
 OperationalWorkflowState
} from "../state/OperationalWorkflowState";


export interface OperationalWorkflowContext {


    date:string;


    state:OperationalWorkflowState;


    routeCount:number;


    verifiedCount:number;


}
'@ |
Out-File `
"$root/workflow/WorkflowContext.ts" `
-Encoding utf8



@'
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
'@ |
Out-File `
"$root/workflow/engine/OperationalWorkflowEngine.ts" `
-Encoding utf8



@'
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
'@ |
Out-File `
"$root/workflow/AssignmentWorkflow.ts" `
-Encoding utf8



@'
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
'@ |
Out-File `
"$root/workflow/AttendanceReconciliationWorkflow.ts" `
-Encoding utf8



Write-Host "[2/5] Workflow engine generated"



@'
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

'@ |
Out-File `
"$root/workflow/tests/OperationalWorkflowTest.ts" `
-Encoding utf8



Write-Host "[3/5] Workflow test generated"



$evidence=@{

 milestone="MCK-TEMPLE-REALITY-005.7.3"

 layer="WORKFLOW_ENGINE"

 status="GENERATED"

 timestamp=(Get-Date).ToString("s")

}


$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-005-7-3-evidence.json" `
-Encoding utf8



Write-Host "[4/5] Evidence created"



Write-Host "[5/5] TypeScript validation"

npx tsc --noEmit


if($LASTEXITCODE -ne 0){

 Write-Host "FAILED"
 exit 1

}



Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-005.7.3 PASS"
Write-Host "======================================="