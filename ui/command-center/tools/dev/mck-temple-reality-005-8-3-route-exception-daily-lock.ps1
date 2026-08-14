Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-005.8.3"
Write-Host " Route Exception Adjustment & Daily Lock"
Write-Host "======================================="


$root="src/ui/operational/routes"


$folders=@(

"$root/exception",

"$root/exception/model",

"$root/exception/service",

"$root/lock"

)


foreach($folder in $folders){

 if(!(Test-Path $folder)){

    New-Item `
    -ItemType Directory `
    -Path $folder `
    -Force | Out-Null

 }

}


Write-Host "[1/5] Exception workspace created"



@'
export type RouteExceptionType =

| "DRIVER_CHANGE"

| "VEHICLE_CHANGE"

| "ROUTE_CHANGE"

| "CANCEL_TRIP";

'@ |
Out-File `
"$root/exception/model/RouteExceptionType.ts" `
-Encoding utf8



@'
export interface RouteExceptionRecord {


id:string;


routeId:string;


type:string;


oldValue:string;


newValue:string;


reason:string;


status:

| "PENDING"

| "APPROVED"

| "REJECTED";


}

'@ |
Out-File `
"$root/exception/model/RouteExceptionRecord.ts" `
-Encoding utf8



@'
import {
 RouteExceptionRecord
}
from "../model/RouteExceptionRecord";


export class RouteExceptionService {


create(

exception:RouteExceptionRecord

){

return {

...exception,

status:"PENDING"

};

}



approve(

exception:RouteExceptionRecord

){

return {

...exception,

status:"APPROVED"

};

}


}

'@ |
Out-File `
"$root/exception/service/RouteExceptionService.ts" `
-Encoding utf8



@'
export type DailyLockStatus =

| "DRAFT"

| "OPERATING"

| "VERIFIED"

| "LOCKED";

'@ |
Out-File `
"$root/lock/DailyLockStatus.ts" `
-Encoding utf8



@'
export class DailyLockService {


lock(

status:string

){

if(status!=="VERIFIED"){

throw new Error(
"Cannot lock unverified operation"
);

}


return "LOCKED";

}


}

'@ |
Out-File `
"$root/lock/DailyLockService.ts" `
-Encoding utf8



Write-Host "[2/5] Exception and lock services generated"



$evidence=@{

 milestone="MCK-TEMPLE-REALITY-005.8.3"

 layer="ROUTE_EXCEPTION_DAILY_LOCK"

 status="GENERATED"

 timestamp=(Get-Date).ToString("s")

}


$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-005-8-3-evidence.json" `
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
Write-Host " MCK-TEMPLE-REALITY-005.8.3 PASS"
Write-Host "======================================="