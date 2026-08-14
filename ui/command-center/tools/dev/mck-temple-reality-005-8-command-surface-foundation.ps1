Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-005.8"
Write-Host " Operational Reality Command Surface"
Write-Host "======================================="


$root="src/ui/operational"


$folders=@(

"$root/command-center",

"$root/routes",

"$root/assignment",

"$root/attendance",

"$root/components"

)


foreach($folder in $folders){

 if(!(Test-Path $folder)){

    New-Item `
    -ItemType Directory `
    -Path $folder `
    -Force | Out-Null

 }

}


Write-Host "[1/5] UI structure created"



@'
export interface RouteOperationalView {


routeId:string;


routeName:string;


vehicleId:string;


driverId:string;


assignmentStatus:string;


attendanceStatus:string;


}

'@ |
Out-File `
"$root/routes/RouteOperationalView.ts" `
-Encoding utf8



@'
import {
 RouteOperationalView
}
from "../routes/RouteOperationalView";


export interface AssignmentSurfaceState {


selectedRoute?:string;


routes:RouteOperationalView[];


}

'@ |
Out-File `
"$root/command-center/AssignmentSurfaceState.ts" `
-Encoding utf8



@'
export class OperationalCommandSurface {


private routes:string[]=[];


registerRoute(

routeId:string

){

 this.routes.push(routeId);

}



getRoutes(){

 return this.routes;

}


}

'@ |
Out-File `
"$root/command-center/OperationalCommandSurface.ts" `
-Encoding utf8



@'
export interface RouteAttendanceSurface {


routeId:string;


drivers:string[];


verified:boolean;


}

'@ |
Out-File `
"$root/attendance/RouteAttendanceSurface.ts" `
-Encoding utf8



@'
export interface ExceptionSurface {


routeId:string;


type:string;


reason:string;


status:string;


}

'@ |
Out-File `
"$root/components/ExceptionSurface.ts" `
-Encoding utf8



Write-Host "[2/5] Command surface contracts generated"



$evidence=@{

 milestone="MCK-TEMPLE-REALITY-005.8"

 layer="COMMAND_SURFACE_FOUNDATION"

 status="GENERATED"

 timestamp=(Get-Date).ToString("s")

}



$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-005-8-evidence.json" `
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
Write-Host " MCK-TEMPLE-REALITY-005.8 PASS"
Write-Host "======================================="