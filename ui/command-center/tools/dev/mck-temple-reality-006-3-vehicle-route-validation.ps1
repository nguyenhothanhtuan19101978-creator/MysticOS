Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-006.3"
Write-Host " Vehicle Fixed Route Intelligence"
Write-Host " Assignment Validation"
Write-Host "======================================="


$root="src/core/reality/operational/planning/validation"


$folders=@(

"$root/model",

"$root/engine",

"$root/service"

)


foreach($folder in $folders){

 if(!(Test-Path $folder)){

    New-Item `
    -ItemType Directory `
    -Path $folder `
    -Force | Out-Null

 }

}


Write-Host "[1/5] Validation structure created"



@'
export interface VehicleRouteProfile {


vehicleId:string;


fixedRouteId:string;


}

'@ |
Out-File `
"$root/model/VehicleRouteProfile.ts" `
-Encoding utf8



@'
export interface AssignmentConflict {


type:string;


entityId:string;


message:string;


}

'@ |
Out-File `
"$root/model/AssignmentConflict.ts" `
-Encoding utf8



@'
export interface ValidationResult {


valid:boolean;


conflicts:any[];


}

'@ |
Out-File `
"$root/model/ValidationResult.ts" `
-Encoding utf8



@'
export class VehicleRouteValidationEngine {


validate(

vehicle:any,

routeId:string

){


if(vehicle.fixedRouteId!==routeId){


return {

valid:false,

reason:
"VEHICLE_FIXED_ROUTE_CONFLICT"

};


}


return {

valid:true

};


}


}

'@ |
Out-File `
"$root/engine/VehicleRouteValidationEngine.ts" `
-Encoding utf8



@'
export class DriverConflictDetectionEngine {


check(

assignments:any[]

){


const drivers=

assignments.map(

x=>x.driverId

);



return {

duplicated:

drivers.length !==

new Set(drivers).size


};


}


}

'@ |
Out-File `
"$root/engine/DriverConflictDetectionEngine.ts" `
-Encoding utf8



@'
export class AssignmentConflictEngine {


detect(

assignments:any[]

){


const vehicles=

assignments.map(

x=>x.vehicleId

);



return {


vehicleDuplicate:

vehicles.length !==

new Set(vehicles).size


};


}


}

'@ |
Out-File `
"$root/engine/AssignmentConflictEngine.ts" `
-Encoding utf8



@'
export class AssignmentValidationService {


validate(data:any){


return {


status:"CHECKED",

data


};


}


}

'@ |
Out-File `
"$root/service/AssignmentValidationService.ts" `
-Encoding utf8



Write-Host "[2/5] Validation engines generated"



$evidence=@{

 milestone="MCK-TEMPLE-REALITY-006.3"

 layer="VEHICLE_FIXED_ROUTE_VALIDATION"

 status="GENERATED"

 timestamp=(Get-Date).ToString("s")

}



$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-006-3-evidence.json" `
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
Write-Host " MCK-TEMPLE-REALITY-006.3 PASS"
Write-Host "======================================="