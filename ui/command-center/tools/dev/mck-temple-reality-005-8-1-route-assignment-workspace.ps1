Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-005.8.1"
Write-Host " Route Assignment Workspace"
Write-Host "======================================="


$root="src/ui/operational"


$folders=@(

"$root/routes/workspace",

"$root/routes/components",

"$root/routes/state"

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
export interface RouteAssignmentWorkspace {


routeId:string;


routeName:string;


vehicleId:string;


assignedDriver:string;


assignmentStatus:string;


}

'@ |
Out-File `
"$root/routes/workspace/RouteAssignmentWorkspace.ts" `
-Encoding utf8



@'
export interface RouteWorkspaceState {


selectedRouteId?:string;


assignment?:{

driverId:string;

vehicleId:string;

};


attendanceVisible:boolean;


}

'@ |
Out-File `
"$root/routes/state/RouteWorkspaceState.ts" `
-Encoding utf8



@'
import {
 RouteAssignmentWorkspace
}
from "../workspace/RouteAssignmentWorkspace";


export class RouteAssignmentWorkspaceService {


open(

route:RouteAssignmentWorkspace

){

 return {

  route,

  attendanceVisible:true

 };

}



changeDriver(

workspace:RouteAssignmentWorkspace,

driverId:string

){

 return {

  ...workspace,

  assignedDriver:driverId,

  assignmentStatus:"CHANGED"

 };

}


}

'@ |
Out-File `
"$root/routes/workspace/RouteAssignmentWorkspaceService.ts" `
-Encoding utf8



@'
export interface RouteAttendancePanel {


routeId:string;


date:string;


driverId:string;


status:string;


}

'@ |
Out-File `
"$root/routes/components/RouteAttendancePanel.ts" `
-Encoding utf8



Write-Host "[2/5] Route workspace generated"



$evidence=@{

 milestone="MCK-TEMPLE-REALITY-005.8.1"

 layer="ROUTE_ASSIGNMENT_WORKSPACE"

 status="GENERATED"

 timestamp=(Get-Date).ToString("s")

}


$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-005-8-1-evidence.json" `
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
Write-Host " MCK-TEMPLE-REALITY-005.8.1 PASS"
Write-Host "======================================="