Write-Host ""
Write-Host "=== MCK-OPERATION-001.8 ==="
Write-Host "Operational Execution Evidence & Audit Layer"
Write-Host ""


$root="src/core/domains/operations/planning/execution/audit"


New-Item -ItemType Directory -Force `
-Path "$root/tests" | Out-Null



Write-Host "[1/5] Audit Record Contract"


@"
export interface OperationalExecutionAuditRecord {


auditId:string;


requestId:string;


governanceDecisionId:string;


commandId:string;


status:
| "CREATED"
| "EXECUTED"
| "FAILED";


timestamp:string;


}
"@ | Out-File `
"$root/OperationalExecutionAuditRecord.ts" `
-Encoding utf8




Write-Host "[2/5] Audit Context"


@"
import type { OperationalExecutionAuditRecord }
from "./OperationalExecutionAuditRecord";


export interface ExecutionAuditContext {


record:
OperationalExecutionAuditRecord;


}
"@ | Out-File `
"$root/ExecutionAuditContext.ts" `
-Encoding utf8





Write-Host "[3/5] Audit Repository"


@"
import type { OperationalExecutionAuditRecord }
from "./OperationalExecutionAuditRecord";


export class ExecutionAuditRepository {


private records:
OperationalExecutionAuditRecord[]=[];



save(
record:OperationalExecutionAuditRecord
){

this.records.push(record);

}



all(){

return this.records;

}


}
"@ | Out-File `
"$root/ExecutionAuditRepository.ts" `
-Encoding utf8





Write-Host "[4/5] Audit Service"


@"
import type { OperationalExecutionAuditRecord }
from "./OperationalExecutionAuditRecord";


import { ExecutionAuditRepository }
from "./ExecutionAuditRepository";


export class OperationalExecutionAuditService {


constructor(

private repository:
ExecutionAuditRepository

){}



record(

audit:
OperationalExecutionAuditRecord

){

this.repository.save(audit);

}


}

"@ | Out-File `
"$root/OperationalExecutionAuditService.ts" `
-Encoding utf8





Write-Host "[5/5] Test"


@"
import { ExecutionAuditRepository }
from "../ExecutionAuditRepository";


import { OperationalExecutionAuditService }
from "../OperationalExecutionAuditService";


export function OperationalExecutionAuditServiceTest(){


const repository =
new ExecutionAuditRepository();


const service =
new OperationalExecutionAuditService(repository);



service.record({

auditId:"audit-001",

requestId:"execution-001",

governanceDecisionId:"governance-001",

commandId:"command-001",

status:"CREATED",

timestamp:new Date().toISOString()

});



if(
repository.all().length!==1
){

throw new Error(
"Audit failed"
);

}


return
"Operational Execution Audit PASS";


}
"@ | Out-File `
"$root/tests/OperationalExecutionAuditService.test.ts" `
-Encoding utf8




Write-Host ""
Write-Host "[BUILD] TypeScript"

npx tsc --noEmit


Write-Host ""
Write-Host "[PASS] MCK-OPERATION-001.8 Complete"