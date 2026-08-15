Write-Host ""
Write-Host "=== MCK-OPERATION-001.6 ==="
Write-Host "Operational Planning Execution Boundary Layer"
Write-Host ""


$root="src/core/domains/operations/planning/execution"


New-Item `
-ItemType Directory `
-Force `
-Path "$root/tests" | Out-Null


Write-Host "[1/5] Execution Request Contract"


@"
export interface OperationalExecutionRequest {

    requestId:string;

    governanceDecisionId:string;

    planId:string;

    status:
    | "CREATED"
    | "APPROVED"
    | "BLOCKED";

}
"@ | Out-File `
"$root/OperationalExecutionRequest.ts" `
-Encoding utf8



Write-Host "[2/5] Execution Boundary Context"


@"
import type { OperationalExecutionRequest }
from "./OperationalExecutionRequest";


export interface ExecutionBoundaryContext {

    request:
    OperationalExecutionRequest;

}
"@ | Out-File `
"$root/ExecutionBoundaryContext.ts" `
-Encoding utf8



Write-Host "[3/5] Execution Evidence"


@"
export interface ExecutionEvidence {

    requestId:string;

    validated:boolean;

    reason:string;

}
"@ | Out-File `
"$root/ExecutionEvidence.ts" `
-Encoding utf8



Write-Host "[4/5] Boundary Engine"


@"
import type { ExecutionBoundaryContext }
from "./ExecutionBoundaryContext";


import type { OperationalExecutionRequest }
from "./OperationalExecutionRequest";


export class OperationalExecutionBoundaryEngine {


validate(
context:ExecutionBoundaryContext
):OperationalExecutionRequest {


if(
context.request.status==="APPROVED"
){

return context.request;

}


return {

...context.request,

status:"BLOCKED"

};


}


}
"@ | Out-File `
"$root/OperationalExecutionBoundaryEngine.ts" `
-Encoding utf8



Write-Host "[5/5] Test"


@"
import { OperationalExecutionBoundaryEngine }
from "../OperationalExecutionBoundaryEngine";


export function OperationalExecutionBoundaryEngineTest(){


const engine =
new OperationalExecutionBoundaryEngine();


const result =
engine.validate({

request:{

requestId:"execution-001",

governanceDecisionId:"governance-001",

planId:"plan-001",

status:"CREATED"

}

});


if(
result.status!=="BLOCKED"
){

throw new Error(
"Execution boundary failed"
);

}


return
"Operational Execution Boundary PASS";


}
"@ | Out-File `
"$root/tests/OperationalExecutionBoundaryEngine.test.ts" `
-Encoding utf8



Write-Host ""
Write-Host "[BUILD] TypeScript"

npx tsc --noEmit


Write-Host ""
Write-Host "[PASS] MCK-OPERATION-001.6 Complete"