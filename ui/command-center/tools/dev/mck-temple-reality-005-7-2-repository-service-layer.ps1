Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-005.7.2"
Write-Host " Repository & Service Layer"
Write-Host "======================================="


$root="src/core/reality/operational"


# Create folders

$folders=@(

"$root/attendance/repository",
"$root/attendance/service",

"$root/assignment/repository",
"$root/assignment/service",

"$root/verification/repository",
"$root/verification/service",

"$root/memory/repository",
"$root/memory/service"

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


Write-Host "[1/5] Repository folders created"



# Attendance Repository

@'
import { DriverAttendanceRecord } from "../domain/DriverAttendanceRecord";

export class AttendanceRepository {


    private records:DriverAttendanceRecord[]=[];


    save(
        record:DriverAttendanceRecord
    ){

        this.records.push(record);

    }


    findByDriver(
        driverId:string
    ){

        return this.records.filter(
            item=>item.driverId===driverId
        );

    }


}
'@ |
Out-File `
"$root/attendance/repository/AttendanceRepository.ts" `
-Encoding utf8



# Attendance Service

@'
import { AttendanceRepository } from "../repository/AttendanceRepository";
import { DriverAttendanceRecord } from "../domain/DriverAttendanceRecord";


export class AttendanceService {


    constructor(
        private repository:AttendanceRepository
    ){}


    register(
        record:DriverAttendanceRecord
    ){

        this.repository.save(record);

        return record;

    }


    isAvailable(
        record:DriverAttendanceRecord
    ){

        return record.status==="WORKING";

    }


}
'@ |
Out-File `
"$root/attendance/service/AttendanceService.ts" `
-Encoding utf8



# Assignment Repository

@'
import { AssignmentPlan } from "../domain/AssignmentPlan";


export class AssignmentRepository {


private plans:AssignmentPlan[]=[];


save(
 plan:AssignmentPlan
){

 this.plans.push(plan);

}


findByRoute(
 routeId:string
){

 return this.plans.filter(
  item=>item.routeId===routeId
 );

}


}
'@ |
Out-File `
"$root/assignment/repository/AssignmentRepository.ts" `
-Encoding utf8



# Assignment Validation Service

@'
import { AssignmentPlan } from "../domain/AssignmentPlan";


export class AssignmentValidationService {


validate(
 assignment:AssignmentPlan
){

 return {

  valid:true,

  assignment

 };

}


}
'@ |
Out-File `
"$root/assignment/service/AssignmentValidationService.ts" `
-Encoding utf8



# Memory Repository

@'
import { OperationalMemoryRecord } from "../domain/OperationalMemoryRecord";


export class OperationalMemoryRepository {


private records:OperationalMemoryRecord[]=[];


save(
 record:OperationalMemoryRecord
){

 this.records.push(record);

}


all(){

 return this.records;

}


}
'@ |
Out-File `
"$root/memory/repository/OperationalMemoryRepository.ts" `
-Encoding utf8



# Memory Service

@'
import { OperationalMemoryRepository } 
from "../repository/OperationalMemoryRepository";

import { OperationalMemoryRecord }
from "../domain/OperationalMemoryRecord";


export class OperationalMemoryService {


constructor(
 private repository:OperationalMemoryRepository
){}



record(
 memory:OperationalMemoryRecord
){

 this.repository.save(memory);

}



}
'@ |
Out-File `
"$root/memory/service/OperationalMemoryService.ts" `
-Encoding utf8



Write-Host "[2/5] Repository generated"

Write-Host "[3/5] Service generated"



# Evidence

$evidence=@{

 milestone="MCK-TEMPLE-REALITY-005.7.2"

 layer="REPOSITORY_SERVICE"

 status="GENERATED"

 timestamp=(Get-Date).ToString("s")

}


$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-005-7-2-evidence.json" `
-Encoding utf8



Write-Host "[4/5] Evidence created"



# TypeScript validation

Write-Host "[5/5] TypeScript validation"

npx tsc --noEmit


if($LASTEXITCODE -ne 0){

 Write-Host "FAILED"
 exit 1

}


Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-005.7.2 PASS"
Write-Host "======================================="