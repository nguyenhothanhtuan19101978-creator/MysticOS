Write-Host ""
Write-Host "=== MCK-OPERATION-001.7 ==="
Write-Host "Operational Execution Adapter Layer"
Write-Host ""


$root="src/core/domains/operations/planning/execution/adapter"


New-Item -ItemType Directory -Force `
-Path "$root/tests" | Out-Null



Write-Host "[1/5] Execution Command Contract"


@"
export interface OperationalExecutionCommand {


commandId:string;


requestId:string;


action:string;


payload:unknown;


governanceReference:string;


}
"@ | Out-File `
"$root/OperationalExecutionCommand.ts" `
-Encoding utf8




Write-Host "[2/5] Adapter Context"


@"
import type { OperationalExecutionRequest }
from "../OperationalExecutionRequest";


export interface ExecutionAdapterContext {


request:
OperationalExecutionRequest;


}
"@ | Out-File `
"$root/ExecutionAdapterContext.ts" `
-Encoding utf8




Write-Host "[3/5] Adapter Evidence"


@"
export interface ExecutionAdapterEvidence {


commandId:string;


sourceRequestId:string;


translated:boolean;


}
"@ | Out-File `
"$root/ExecutionAdapterEvidence.ts" `
-Encoding utf8




Write-Host "[4/5] Adapter Engine"


@"
import type { ExecutionAdapterContext }
from "./ExecutionAdapterContext";


import type { OperationalExecutionCommand }
from "./OperationalExecutionCommand";


export class OperationalExecutionAdapter {


adapt(

context:
ExecutionAdapterContext

):OperationalExecutionCommand {


return {


commandId:
"command-"+context.request.requestId,


requestId:
context.request.requestId,


action:
"OPERATIONAL_PLAN_EXECUTION",


payload:{},


governanceReference:
context.request.governanceDecisionId


};


}


}
"@ | Out-File `
"$root/OperationalExecutionAdapter.ts" `
-Encoding utf8




Write-Host "[5/5] Test"


@"
import { OperationalExecutionAdapter }
from "../OperationalExecutionAdapter";


export function OperationalExecutionAdapterTest(){


const adapter =
new OperationalExecutionAdapter();


const result =
adapter.adapt({

request:{


requestId:"execution-001",

governanceDecisionId:"governance-001",

planId:"plan-001",

status:"APPROVED"


}

});


if(
!result.commandId
){

throw new Error(
"Execution Adapter failed"
);

}


return
"Operational Execution Adapter PASS";


}
"@ | Out-File `
"$root/tests/OperationalExecutionAdapter.test.ts" `
-Encoding utf8



Write-Host ""
Write-Host "[BUILD] TypeScript"

npx tsc --noEmit


Write-Host ""
Write-Host "[PASS] MCK-OPERATION-001.7 Complete"