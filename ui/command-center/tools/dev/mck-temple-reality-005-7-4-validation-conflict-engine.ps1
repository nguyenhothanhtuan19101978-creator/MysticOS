Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-005.7.4"
Write-Host " Validation & Conflict Detection Engine"
Write-Host "======================================="


$root="src/core/reality/operational"


$folders=@(
"$root/validation",
"$root/validation/rules",
"$root/validation/service",
"$root/validation/model"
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
export type ValidationStatus =

| "VALID"

| "WARNING"

| "BLOCKED";
'@ |
Out-File `
"$root/validation/model/ValidationStatus.ts" `
-Encoding utf8



@'
import {
 ValidationStatus
} from "./ValidationStatus";


export interface ValidationResult {


 status:ValidationStatus;


 errors:string[];


 warnings:string[];


 evidence:string[];


}
'@ |
Out-File `
"$root/validation/model/ValidationResult.ts" `
-Encoding utf8



@'
export interface AssignmentValidationInput {


 driverId:string;


 vehicleId:string;


 routeId:string;


 driverAvailable:boolean;


 vehicleAvailable:boolean;


 licenseValid:boolean;


 inspectionValid:boolean;


}
'@ |
Out-File `
"$root/validation/model/AssignmentValidationInput.ts" `
-Encoding utf8



@'
import {
 AssignmentValidationInput
} from "../model/AssignmentValidationInput";


import {
 ValidationResult
} from "../model/ValidationResult";


export class AssignmentConflictDetector {


validate(

 input:AssignmentValidationInput

):ValidationResult{


const errors:string[]=[];

const warnings:string[]=[];

const evidence:string[]=[];



if(!input.driverAvailable){

 errors.push(
 "DRIVER_NOT_AVAILABLE"
 );

}



if(!input.vehicleAvailable){

 errors.push(
 "VEHICLE_NOT_AVAILABLE"
 );

}



if(!input.licenseValid){

 warnings.push(
 "LICENSE_WARNING"
 );

}



if(!input.inspectionValid){

 warnings.push(
 "INSPECTION_WARNING"
 );

}



if(errors.length>0){

 return {

 status:"BLOCKED",

 errors,

 warnings,

 evidence

 };

}



return {

 status:"VALID",

 errors,

 warnings,

 evidence:[

 "DRIVER_AVAILABLE",

 "VEHICLE_AVAILABLE",

 "COMPLIANCE_CHECKED"

 ]

};


}


}
'@ |
Out-File `
"$root/validation/service/AssignmentConflictDetector.ts" `
-Encoding utf8



@'
export interface ConflictRule {


name:string;


description:string;


}
'@ |
Out-File `
"$root/validation/rules/ConflictRule.ts" `
-Encoding utf8



Write-Host "[2/5] Validation engine generated"



$evidence=@{

 milestone="MCK-TEMPLE-REALITY-005.7.4"

 layer="VALIDATION_CONFLICT_ENGINE"

 status="GENERATED"

 timestamp=(Get-Date).ToString("s")

}


$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-005-7-4-evidence.json" `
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
Write-Host " MCK-TEMPLE-REALITY-005.7.4 PASS"
Write-Host "======================================="