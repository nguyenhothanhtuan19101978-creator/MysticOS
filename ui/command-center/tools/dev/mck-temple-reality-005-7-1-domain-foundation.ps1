Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-005.7.1"
Write-Host " Operational Reality Domain Foundation"
Write-Host "======================================="
Write-Host ""

$root = "src/core/reality/operational"


# 1. Create folders

$folders = @(

"$root/attendance/domain",
"$root/assignment/domain",
"$root/compliance/domain",
"$root/verification/domain",
"$root/exception/domain",
"$root/governance/domain",
"$root/memory/domain"

)


foreach($folder in $folders){

    if(!(Test-Path $folder)){

        New-Item `
        -ItemType Directory `
        -Path $folder `
        -Force | Out-Null

        Write-Host "Created:" $folder
    }

}


Write-Host ""
Write-Host "[1/4] Folder structure complete"


# 2. Generate domain contracts


@'
export type AttendanceStatus =
    | "WORKING"
    | "LEAVE"
    | "TRAINING"
    | "DOCUMENT_PROCESSING";
'@ |
Out-File `
"$root/attendance/domain/AttendanceStatus.ts" `
-Encoding utf8



@'
import { AttendanceStatus } from "./AttendanceStatus";

export interface DriverAttendanceRecord {

    id:string;

    driverId:string;

    date:string;

    routeId:string;

    status:AttendanceStatus;

    consecutiveWorkDays:number;

    note?:string;

}
'@ |
Out-File `
"$root/attendance/domain/DriverAttendanceRecord.ts" `
-Encoding utf8



@'
export type AssignmentStatus =
    | "DRAFT"
    | "VALIDATED"
    | "CONFIRMED"
    | "CANCELLED";
'@ |
Out-File `
"$root/assignment/domain/AssignmentStatus.ts" `
-Encoding utf8



@'
import { AssignmentStatus } from "./AssignmentStatus";

export interface AssignmentPlan {

    id:string;

    date:string;

    routeId:string;

    vehicleId:string;

    driverId:string;

    status:AssignmentStatus;

}
'@ |
Out-File `
"$root/assignment/domain/AssignmentPlan.ts" `
-Encoding utf8



@'
export type ComplianceStatus =
    | "VALID"
    | "WARNING"
    | "BLOCKED";
'@ |
Out-File `
"$root/compliance/domain/ComplianceStatus.ts" `
-Encoding utf8



@'
export interface VerifiedAttendanceRecord {

    id:string;

    date:string;

    driverId:string;

    routeId:string;

    vehicleId:string;

    plannedAssignmentId:string;

    actualAssignmentId:string;

    status:
    | "MATCH"
    | "CHANGED"
    | "CANCELLED";

}
'@ |
Out-File `
"$root/verification/domain/VerifiedAttendanceRecord.ts" `
-Encoding utf8



@'
export type DailyLockState =
    | "DRAFT"
    | "OPERATING"
    | "VERIFIED"
    | "LOCKED";
'@ |
Out-File `
"$root/governance/domain/DailyLockState.ts" `
-Encoding utf8



@'
export interface OperationalMemoryRecord {

    id:string;

    type:
    | "ASSIGNMENT"
    | "ATTENDANCE"
    | "EXCEPTION"
    | "DECISION";

    referenceId:string;

    createdAt:string;

}
'@ |
Out-File `
"$root/memory/domain/OperationalMemoryRecord.ts" `
-Encoding utf8


Write-Host ""
Write-Host "[2/4] Domain contracts generated"



# 3. Evidence

$evidence = @{
    milestone = "MCK-TEMPLE-REALITY-005.7.1"
    layer = "DOMAIN"
    status = "GENERATED"
    timestamp = (Get-Date).ToString("s")
}


$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-005-7-1-evidence.json" `
-Encoding utf8



Write-Host ""
Write-Host "[3/4] Evidence created"



# 4. Build validation


Write-Host ""
Write-Host "[4/4] TypeScript validation"


npx tsc --noEmit


if($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "FAILED"
    exit 1

}


Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-005.7.1 PASS"
Write-Host "======================================="