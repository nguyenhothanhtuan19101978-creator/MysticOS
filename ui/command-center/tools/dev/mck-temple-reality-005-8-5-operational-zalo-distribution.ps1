Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-005.8.5"
Write-Host " Operational Zalo Distribution Boundary"
Write-Host "======================================="


$root="src/core/reality/operational/distribution"


$folders=@(

"$root/model",

"$root/adapter",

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


Write-Host "[1/5] Distribution structure created"



@'
export type DistributionChannel =

| "ZALO"

| "EMAIL"

| "INTERNAL";

'@ |
Out-File `
"$root/model/DistributionChannel.ts" `
-Encoding utf8



@'
export interface DistributionPackage {


channel:string;


title:string;


content:string;


recipients:string[];


}

'@ |
Out-File `
"$root/model/DistributionPackage.ts" `
-Encoding utf8



@'
export interface DistributionEvidence {


channel:string;


status:string;


sentAt:string;


}

'@ |
Out-File `
"$root/model/DistributionEvidence.ts" `
-Encoding utf8



@'
import {
 DistributionPackage
}
from "../model/DistributionPackage";


export class ZaloDistributionAdapter {


send(

payload:DistributionPackage

){


return {

channel:"ZALO",

status:"READY",

payload

};


}


}

'@ |
Out-File `
"$root/adapter/ZaloDistributionAdapter.ts" `
-Encoding utf8



@'
import {
 ZaloDistributionAdapter
}
from "../adapter/ZaloDistributionAdapter";


export class OperationalDistributionService {


constructor(

private adapter:ZaloDistributionAdapter

){}



publish(

packageData:any

){


return this.adapter.send(packageData);


}


}

'@ |
Out-File `
"$root/service/OperationalDistributionService.ts" `
-Encoding utf8



Write-Host "[2/5] Zalo boundary generated"



$evidence=@{

 milestone="MCK-TEMPLE-REALITY-005.8.5"

 layer="OPERATIONAL_ZALO_DISTRIBUTION"

 status="GENERATED"

 timestamp=(Get-Date).ToString("s")

}



$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-005-8-5-evidence.json" `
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
Write-Host " MCK-TEMPLE-REALITY-005.8.5 PASS"
Write-Host "======================================="