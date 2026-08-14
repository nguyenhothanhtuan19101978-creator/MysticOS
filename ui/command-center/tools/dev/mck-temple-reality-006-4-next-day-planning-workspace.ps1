Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-006.4"
Write-Host " Next Day Assignment Planning Workspace"
Write-Host "======================================="


$root="src/core/reality/operational/planning/workspace"


$folders=@(

"$root/model",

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


Write-Host "[1/5] Workspace structure created"



@'
export interface PlanningWorkspace {


date:string;


routes:any[];


status:string;


}

'@ |
Out-File `
"$root/model/PlanningWorkspace.ts" `
-Encoding utf8



@'
export interface PlanningRouteView {


routeId:string;


vehicleId:string;


recommendedDriver:string;


riskLevel:string;


}

'@ |
Out-File `
"$root/model/PlanningRouteView.ts" `
-Encoding utf8



@'
export interface PlanningDecision {


routeId:string;


driverId:string;


decision:

| "APPROVED"

| "ADJUSTED"

| "REJECTED";


}

'@ |
Out-File `
"$root/model/PlanningDecision.ts" `
-Encoding utf8



@'
export type PlanningWorkspaceState =

| "DRAFT"

| "REVIEWING"

| "APPROVED"

| "LOCKED";

'@ |
Out-File `
"$root/state/PlanningWorkspaceState.ts" `
-Encoding utf8



@'
export class NextDayPlanningWorkspaceService {


load(

date:string

){


return {


date,

status:"REVIEWING"

};


}



approve(

workspace:any

){

return {


...workspace,

status:"APPROVED"

};


}


}

'@ |
Out-File `
"$root/service/NextDayPlanningWorkspaceService.ts" `
-Encoding utf8



Write-Host "[2/5] Planning workspace generated"



$evidence=@{

 milestone="MCK-TEMPLE-REALITY-006.4"

 layer="NEXT_DAY_ASSIGNMENT_PLANNING_WORKSPACE"

 status="GENERATED"

 timestamp=(Get-Date).ToString("s")

}



$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-006-4-evidence.json" `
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
Write-Host " MCK-TEMPLE-REALITY-006.4 PASS"
Write-Host "======================================="