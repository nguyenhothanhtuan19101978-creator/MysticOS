Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-005.8.2"
Write-Host " Route Attendance Verification Workspace"
Write-Host "======================================="


$root="src/ui/operational/routes"


$folders=@(

"$root/verification",

"$root/verification/service",

"$root/verification/model"

)


foreach($folder in $folders){

 if(!(Test-Path $folder)){

    New-Item `
    -ItemType Directory `
    -Path $folder `
    -Force | Out-Null

 }

}


Write-Host "[1/5] Verification workspace structure created"



@'
export type AttendanceVerificationStatus =

| "MATCH"

| "CHANGED"

| "EXCEPTION";

'@ |
Out-File `
"$root/verification/model/AttendanceVerificationStatus.ts" `
-Encoding utf8



@'
export interface RouteAttendanceVerification {


routeId:string;


date:string;


plannedDriverId:string;


actualDriverId:string;


plannedVehicleId:string;


actualVehicleId:string;


status:string;


}

'@ |
Out-File `
"$root/verification/model/RouteAttendanceVerification.ts" `
-Encoding utf8



@'
import {
 RouteAttendanceVerification
}
from "../model/RouteAttendanceVerification";


export class RouteAttendanceVerificationService {


verify(

record:RouteAttendanceVerification

){


if(

record.plannedDriverId ===

record.actualDriverId

){


return {

...record,

status:"MATCH"

};

}



return {

...record,

status:"CHANGED"

};


}



}

'@ |
Out-File `
"$root/verification/service/RouteAttendanceVerificationService.ts" `
-Encoding utf8



@'
export interface RouteVerificationEvidence {


routeId:string;


status:string;


verifiedAt:string;


}

'@ |
Out-File `
"$root/verification/model/RouteVerificationEvidence.ts" `
-Encoding utf8



Write-Host "[2/5] Verification services generated"



$evidence=@{

 milestone="MCK-TEMPLE-REALITY-005.8.2"

 layer="ROUTE_ATTENDANCE_VERIFICATION"

 status="GENERATED"

 timestamp=(Get-Date).ToString("s")

}


$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-005-8-2-evidence.json" `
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
Write-Host " MCK-TEMPLE-REALITY-005.8.2 PASS"
Write-Host "======================================="