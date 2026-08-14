Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-005.9.1"
Write-Host " Operational Memory Query Surface"
Write-Host "======================================="


$root="src/core/reality/operational/memory"


$folders=@(

"$root/query",

"$root/search",

"$root/timeline"

)


foreach($folder in $folders){

 if(!(Test-Path $folder)){

    New-Item `
    -ItemType Directory `
    -Path $folder `
    -Force | Out-Null

 }

}


Write-Host "[1/5] Query structure created"



@'
export interface MemoryQueryFilter {


routeId?:string;


driverId?:string;


vehicleId?:string;


fromDate?:string;


toDate?:string;


}

'@ |
Out-File `
"$root/query/MemoryQueryFilter.ts" `
-Encoding utf8



@'
export interface OperationalMemoryQuery {


filter:MemoryQueryFilter;


keyword?:string;


}

'@ |
Out-File `
"$root/query/OperationalMemoryQuery.ts" `
-Encoding utf8



@'
export interface MemoryQueryResult {


records:any[];


total:number;


}

'@ |
Out-File `
"$root/query/MemoryQueryResult.ts" `
-Encoding utf8



@'
export class OperationalHistorySearchService {


search(

records:any[],

filter:any

){


return records.filter(

record=>{


if(filter.routeId){

return record.routeId===filter.routeId;

}


return true;


}

);


}


}

'@ |
Out-File `
"$root/search/OperationalHistorySearchService.ts" `
-Encoding utf8



@'
export class OperationalTimelineBuilder {


build(records:any[]){


return records.map(

record=>({

date:record.timestamp,

event:record.eventType,

detail:record.reason

})

);


}


}

'@ |
Out-File `
"$root/timeline/OperationalTimelineBuilder.ts" `
-Encoding utf8



Write-Host "[2/5] Query services generated"



$evidence=@{

 milestone="MCK-TEMPLE-REALITY-005.9.1"

 layer="OPERATIONAL_MEMORY_QUERY_SEARCH"

 status="GENERATED"

 timestamp=(Get-Date).ToString("s")

}



$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-005-9-1-evidence.json" `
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
Write-Host " MCK-TEMPLE-REALITY-005.9.1 PASS"
Write-Host "======================================="