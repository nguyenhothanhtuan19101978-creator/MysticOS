# ==========================================================
# MCK-OPS-001.2
# Operational Entity Model
# MysticOS Operations Domain
# ==========================================================

Write-Host ""
Write-Host "=== MCK-OPS-001.2 ==="
Write-Host "Operational Entity Model"
Write-Host ""


$root="src/core/domains/operations/entities"


# ==========================================================
# Folder Structure
# ==========================================================

$folders=@(
    "$root",
    "$root/tests"
)


foreach($folder in $folders){

    New-Item `
    -ItemType Directory `
    -Force `
    $folder | Out-Null

}


Write-Host "[1/6] Entity structure created"



# ==========================================================
# Driver Entity
# ==========================================================

@"
export interface Driver {


    id:string;


    name:string;


    phone?:string;


    status:
    | "ACTIVE"
    | "RESTING"
    | "INACTIVE";


    createdAt:number;


}
"@ | Out-File `
"$root/Driver.ts" `
-Encoding utf8



# ==========================================================
# Vehicle Entity
# ==========================================================

@"
export interface Vehicle {


    id:string;


    plateNumber:string;


    type:string;


    status:
    | "RUNNING"
    | "MAINTENANCE"
    | "STOPPED";


    driverId?:string;


}
"@ | Out-File `
"$root/Vehicle.ts" `
-Encoding utf8



# ==========================================================
# Route Entity
# ==========================================================

@"
export interface Route {


    id:string;


    name:string;


    origin:string;


    destination:string;


    distance:number;


}
"@ | Out-File `
"$root/Route.ts" `
-Encoding utf8



# ==========================================================
# Operation Schedule
# ==========================================================

@"
export interface OperationSchedule {


    id:string;


    driverId:string;


    vehicleId:string;


    routeId:string;


    startTime:number;


    endTime:number;


    status:
    | "PLANNED"
    | "RUNNING"
    | "COMPLETED";


}
"@ | Out-File `
"$root/OperationSchedule.ts" `
-Encoding utf8



Write-Host "[2/6] Core entities created"



# ==========================================================
# Attendance
# ==========================================================

@"
export interface AttendanceRecord {


    id:string;


    driverId:string;


    checkIn:number;


    checkOut?:number;


    status:
    | "PRESENT"
    | "ABSENT";


}
"@ | Out-File `
"$root/AttendanceRecord.ts" `
-Encoding utf8



# ==========================================================
# Maintenance
# ==========================================================

@"
export interface MaintenanceRecord {


    id:string;


    vehicleId:string;


    description:string;


    cost:number;


    timestamp:number;


}
"@ | Out-File `
"$root/MaintenanceRecord.ts" `
-Encoding utf8



# ==========================================================
# Operation Event
# ==========================================================

@"
export interface OperationEvent {


    id:string;


    type:
    | "ACCIDENT"
    | "WARNING"
    | "DELAY"
    | "COMPLETED";


    entityId:string;


    message:string;


    timestamp:number;


}
"@ | Out-File `
"$root/OperationEvent.ts" `
-Encoding utf8



Write-Host "[3/6] Operational models created"



# ==========================================================
# Integration Contract
# ==========================================================

@"
export interface OperationalEntityRegistry {


    entity:
    | "DRIVER"
    | "VEHICLE"
    | "ROUTE"
    | "SCHEDULE"
    | "ATTENDANCE"
    | "MAINTENANCE"
    | "EVENT";


    id:string;


}
"@ | Out-File `
"$root/OperationalEntityRegistry.ts" `
-Encoding utf8



Write-Host "[4/6] Entity registry created"



# ==========================================================
# Test
# ==========================================================

@"
import type {
 Driver
} from "../Driver";


export function DriverEntityTest(){


const driver:Driver={


id:"DRV-001",


name:"Nguyen Van A",


status:"ACTIVE",


createdAt:Date.now()


};


return driver.status==="ACTIVE";


}
"@ | Out-File `
"$root/tests/OperationalEntity.test.ts" `
-Encoding utf8



Write-Host "[5/6] Entity tests created"



# ==========================================================
# TypeScript Validation
# ==========================================================

Write-Host "[6/6] TypeScript validation"


npx tsc --noEmit


if($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "TypeScript validation FAILED"
    exit 1

}



Write-Host ""
Write-Host "=== MCK-OPS-001.2 COMPLETE ==="
Write-Host "Operational Entity Model READY"