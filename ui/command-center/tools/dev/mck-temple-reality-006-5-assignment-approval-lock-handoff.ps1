Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-006.5"
Write-Host " Assignment Approval Lock Handoff"
Write-Host "======================================="


$root="src/core/reality/operational/planning/approval"


$folders=@(

"$root/model",

"$root/engine",

"$root/service",

"$root/state"

)


foreach($folder in $folders){

 if(!(Test-Path $folder)){

    New-Item `
    -ItemType Directory `
    -Path $folder `
    -Force | Out-Null

 }

}


Write-Host "[1/5] Approval structure created"



@'
export interface AssignmentApproval {


assignmentId:string;


approvedBy:string;


approvedAt:string;


status:string;


}

'@ |
Out-File `
"$root/model/AssignmentApproval.ts" `
-Encoding utf8



@'
export interface AssignmentLock {


assignmentId:string;


lockedAt:string;


lockedBy:string;


}

'@ |
Out-File `
"$root/model/AssignmentLock.ts" `
-Encoding utf8



@'
export type AssignmentLifecycleState =

| "DRAFT"

| "REVIEWING"

| "APPROVED"

| "LOCKED"

| "HANDED_OVER";

'@ |
Out-File `
"$root/state/AssignmentLifecycleState.ts" `
-Encoding utf8



@'
export class AssignmentApprovalGate {


validate(

assignment:any

){


if(

assignment.conflicts?.length>0

){

return {

approved:false,

reason:"CONFLICT_EXISTS"

};


}


return {

approved:true

};


}


}

'@ |
Out-File `
"$root/engine/AssignmentApprovalGate.ts" `
-Encoding utf8



@'
export class OperationalHandoffService {


handoff(

assignment:any

){


return {


assignment,

status:"READY_FOR_OPERATION"


};


}


}

'@ |
Out-File `
"$root/service/OperationalHandoffService.ts" `
-Encoding utf8



Write-Host "[2/5] Approval and handoff generated"



$evidence=@{

 milestone="MCK-TEMPLE-REALITY-006.5"

 layer="ASSIGNMENT_APPROVAL_LOCK_HANDOFF"

 status="GENERATED"

 timestamp=(Get-Date).ToString("s")

}



$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-006-5-evidence.json" `
-Encoding utf8



Write-Host "[3/5] Evidence created"



Write-Host "[4/5] TypeScript validation"

npx tsc --noEmit


if($LASTEXITCODE -ne 0){

 Write-Host "FAILED"

 exit 1

}



Write-Host "[5/5] COMPLETE"


Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-006.5 PASS"
Write-Host "======================================="