Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-006.2"
Write-Host " Driver Assignment Recommendation"
Write-Host "======================================="


$root="src/core/reality/operational/planning/recommendation"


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


Write-Host "[1/5] Recommendation structure created"



@'
export interface AssignmentCandidate {


driverId:string;


routeId:string;


vehicleId:string;


score:number;


}

'@ |
Out-File `
"$root/model/AssignmentCandidate.ts" `
-Encoding utf8



@'
export interface AssignmentRecommendationResult {


routeId:string;


selectedDriver:string;


score:number;


reason:string;


}

'@ |
Out-File `
"$root/model/AssignmentRecommendationResult.ts" `
-Encoding utf8



@'
export class RouteCompatibilityEngine {


check(

driver:any,

route:any

){


return {


compatible:

driver.routes?.includes(route.id)

?? false


};


}


}

'@ |
Out-File `
"$root/engine/RouteCompatibilityEngine.ts" `
-Encoding utf8



@'
export class AssignmentRecommendationEngine {


recommend(

candidates:any[]

){


return candidates.sort(

(a,b)=>

b.score-a.score

)[0];


}


}

'@ |
Out-File `
"$root/engine/AssignmentRecommendationEngine.ts" `
-Encoding utf8



@'
export class AssignmentRecommendationService {


generate(

data:any

){


return {


route:data.route,

recommendation:

data.candidates[0]


};


}


}

'@ |
Out-File `
"$root/service/AssignmentRecommendationService.ts" `
-Encoding utf8



Write-Host "[2/5] Recommendation intelligence generated"



$evidence=@{

 milestone="MCK-TEMPLE-REALITY-006.2"

 layer="DRIVER_ASSIGNMENT_RECOMMENDATION_INTELLIGENCE"

 status="GENERATED"

 timestamp=(Get-Date).ToString("s")

}



$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-006-2-evidence.json" `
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
Write-Host " MCK-TEMPLE-REALITY-006.2 PASS"
Write-Host "======================================="