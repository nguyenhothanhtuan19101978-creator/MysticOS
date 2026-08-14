Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-005.9"
Write-Host " Operational Reality Memory Intelligence"
Write-Host "======================================="


$root="src/core/reality/operational/memory"


$folders=@(

"$root/model",

"$root/repository",

"$root/intelligence",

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


Write-Host "[1/5] Memory structure created"



@'
export interface OperationalMemoryRecord {


id:string;


routeId:string;


driverId:string;


vehicleId:string;


eventType:string;


reason:string;


timestamp:string;


}

'@ |
Out-File `
"$root/model/OperationalMemoryRecord.ts" `
-Encoding utf8



@'
export interface OperationalMemoryEvent {


type:string;


description:string;


createdAt:string;


}

'@ |
Out-File `
"$root/model/OperationalMemoryEvent.ts" `
-Encoding utf8



@'
import {
 OperationalMemoryRecord
}
from "../model/OperationalMemoryRecord";


export class OperationalMemoryRepository {


private records:
OperationalMemoryRecord[]=[];



save(

record:OperationalMemoryRecord

){

this.records.push(record);

}



findByRoute(

routeId:string

){

return this.records.filter(

x=>x.routeId===routeId

);

}


}

'@ |
Out-File `
"$root/repository/OperationalMemoryRepository.ts" `
-Encoding utf8



@'
import {
 OperationalMemoryRecord
}
from "../model/OperationalMemoryRecord";


export class OperationalMemoryAnalyzer {


analyze(

records:OperationalMemoryRecord[]

){


return {


total:records.length,


exceptions:

records.filter(

x=>x.eventType==="EXCEPTION"

).length


};


}


}

'@ |
Out-File `
"$root/intelligence/OperationalMemoryAnalyzer.ts" `
-Encoding utf8



@'
export class OperationalMemoryService {


constructor(

private repository:any

){}



record(

memory:any

){

return this.repository.save(memory);

}



queryRoute(

routeId:string

){

return this.repository.findByRoute(routeId);

}


}

'@ |
Out-File `
"$root/service/OperationalMemoryService.ts" `
-Encoding utf8



Write-Host "[2/5] Memory intelligence generated"



$evidence=@{

 milestone="MCK-TEMPLE-REALITY-005.9"

 layer="OPERATIONAL_MEMORY_INTELLIGENCE"

 status="GENERATED"

 timestamp=(Get-Date).ToString("s")

}


$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-005-9-evidence.json" `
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
Write-Host " MCK-TEMPLE-REALITY-005.9 PASS"
Write-Host "======================================="