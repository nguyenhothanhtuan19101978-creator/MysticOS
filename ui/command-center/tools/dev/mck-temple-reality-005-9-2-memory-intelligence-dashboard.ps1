Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-005.9.2"
Write-Host " Operational Memory Intelligence Dashboard"
Write-Host "======================================="


$root="src/core/reality/operational/memory/dashboard"


$folders=@(

"$root/model",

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


Write-Host "[1/5] Dashboard structure created"



@'
export interface MemoryDashboardMetric {


name:string;


value:number;


unit:string;


}

'@ |
Out-File `
"$root/model/MemoryDashboardMetric.ts" `
-Encoding utf8



@'
export type MemoryRiskLevel =

| "LOW"

| "MEDIUM"

| "HIGH";



export interface MemoryRiskIndicator {


entityId:string;


risk:MemoryRiskLevel;


reason:string;


}

'@ |
Out-File `
"$root/model/MemoryRiskIndicator.ts" `
-Encoding utf8



@'
export class DriverOperationRiskAnalyzer {


analyze(

driver:any

){


let risk="LOW";


if(driver.consecutiveDays>15){

risk="MEDIUM";

}


if(driver.consecutiveDays>25){

risk="HIGH";

}


return {

driverId:driver.id,

risk,

reason:
"Consecutive working days analysis"

};


}


}

'@ |
Out-File `
"$root/intelligence/DriverOperationRiskAnalyzer.ts" `
-Encoding utf8



@'
export class RouteStabilityAnalyzer {


analyze(

records:any[]

){


return {


totalRecords:
records.length,


changes:

records.filter(

x=>x.eventType==="EXCEPTION"

).length


};


}


}

'@ |
Out-File `
"$root/intelligence/RouteStabilityAnalyzer.ts" `
-Encoding utf8



@'
export class MemoryDashboardService {


generate(data:any){


return {


drivers:data.drivers,

routes:data.routes,

exceptions:data.exceptions


};


}


}

'@ |
Out-File `
"$root/service/MemoryDashboardService.ts" `
-Encoding utf8



Write-Host "[2/5] Intelligence dashboard generated"



$evidence=@{

 milestone="MCK-TEMPLE-REALITY-005.9.2"

 layer="OPERATIONAL_MEMORY_INTELLIGENCE_DASHBOARD"

 status="GENERATED"

 timestamp=(Get-Date).ToString("s")

}



$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-005-9-2-evidence.json" `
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
Write-Host " MCK-TEMPLE-REALITY-005.9.2 PASS"
Write-Host "======================================="