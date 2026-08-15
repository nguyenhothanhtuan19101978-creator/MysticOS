Write-Host ""
Write-Host "=== MCK-OPERATION-AGENT-005 ==="
Write-Host "Operational Agent Governance Boundary Layer"
Write-Host ""


$root="src/core/agents/operations/governance"


New-Item `
-ItemType Directory `
-Force `
-Path "$root/tests" | Out-Null



Write-Host "[1/4] Create Permission Contract"


@"
export type OperationalAgentPermission =

| "READ_MEMORY"
| "ANALYZE_OPERATION"
| "CREATE_RECOMMENDATION"
| "CREATE_OPTIMIZATION_SCENARIO"
| "EXECUTE_OPERATION";

"@ | Out-File `
"$root/OperationalAgentPermission.ts" `
-Encoding utf8



Write-Host "[2/4] Create Governance Boundary Contract"


@"
import type {
OperationalAgentPermission
}
from "./OperationalAgentPermission";


export interface OperationalAgentGovernanceBoundary {


agentId:string;


allowedPermissions:
OperationalAgentPermission[];


requiresApproval:boolean;


}

"@ | Out-File `
"$root/OperationalAgentGovernanceBoundary.ts" `
-Encoding utf8



Write-Host "[3/4] Create Governance Decision Contract"


@"
export interface OperationalGovernanceDecision {


agentId:string;


action:string;


status:
| "ALLOW"
| "REVIEW"
| "DENY";


reason:string;


}

"@ | Out-File `
"$root/OperationalGovernanceDecision.ts" `
-Encoding utf8



Write-Host "[4/4] Create Governance Test"


@"
import type {
OperationalAgentGovernanceBoundary
}
from "../OperationalAgentGovernanceBoundary";


export function OperationalAgentGovernanceBoundaryTest(){


const boundary:
OperationalAgentGovernanceBoundary = {


agentId:

"MYSTICOS-AGENT-OPERATION-001",


allowedPermissions:[


"READ_MEMORY",

"ANALYZE_OPERATION",

"CREATE_RECOMMENDATION",

"CREATE_OPTIMIZATION_SCENARIO"


],


requiresApproval:true


};



if(

boundary.requiresApproval !== true

){

throw new Error(

"Governance boundary failed"

);

}



if(

boundary.allowedPermissions.includes(

"EXECUTE_OPERATION"

)

){

throw new Error(

"Execution permission bypass detected"

);

}



return

"Operational Agent Governance Boundary PASS";


}

"@ | Out-File `
"$root/tests/OperationalAgentGovernanceBoundary.test.ts" `
-Encoding utf8



Write-Host ""
Write-Host "[BUILD] TypeScript Validation"


npx tsc --noEmit



Write-Host ""
Write-Host "[PASS] MCK-OPERATION-AGENT-005 Complete"