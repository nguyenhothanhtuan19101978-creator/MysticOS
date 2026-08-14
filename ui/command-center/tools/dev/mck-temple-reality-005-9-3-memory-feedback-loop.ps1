Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-005.9.3"
Write-Host " Operational Memory Feedback Loop"
Write-Host "======================================="


$root="src/core/reality/operational/memory/feedback"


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


Write-Host "[1/5] Feedback structure created"



@'
export interface FeedbackSignal {


entityId:string;


type:string;


score:number;


reason:string;


}

'@ |
Out-File `
"$root/model/FeedbackSignal.ts" `
-Encoding utf8



@'
export interface PlanningAdjustment {


rule:string;


source:string;


priority:string;


}

'@ |
Out-File `
"$root/model/PlanningAdjustment.ts" `
-Encoding utf8



@'
import {
 FeedbackSignal
}
from "../model/FeedbackSignal";


export class OperationalFeedbackEngine {


analyze(

record:any

):FeedbackSignal {


let score=0;


if(record.consecutiveDays>20){

score+=50;

}


if(record.exceptionCount>2){

score+=40;

}


return {

entityId:record.driverId,

type:"DRIVER_ASSIGNMENT_RISK",

score,

reason:
"Operational history feedback"

};


}


}

'@ |
Out-File `
"$root/engine/OperationalFeedbackEngine.ts" `
-Encoding utf8



@'
import {
 PlanningAdjustment
}
from "../model/PlanningAdjustment";


export class MemoryFeedbackService {


createAdjustment(

signal:any

):PlanningAdjustment {


return {

rule:
"CHECK_DRIVER_BEFORE_ASSIGNMENT",

source:
signal.type,

priority:
signal.score>70
?
"HIGH"
:
"NORMAL"


};


}


}

'@ |
Out-File `
"$root/service/MemoryFeedbackService.ts" `
-Encoding utf8



Write-Host "[2/5] Feedback intelligence generated"



$evidence=@{

 milestone="MCK-TEMPLE-REALITY-005.9.3"

 layer="OPERATIONAL_MEMORY_FEEDBACK_LOOP"

 status="GENERATED"

 timestamp=(Get-Date).ToString("s")

}



$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-005-9-3-evidence.json" `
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
Write-Host " MCK-TEMPLE-REALITY-005.9.3 PASS"
Write-Host "======================================="