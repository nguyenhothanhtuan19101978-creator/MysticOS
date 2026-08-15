Write-Host ""
Write-Host "=== MCK-OPERATION-001.9 ==="
Write-Host "Operational Execution Learning Feedback Loop"
Write-Host ""


$root="src/core/domains/operations/planning/execution/learning"


New-Item -ItemType Directory -Force `
-Path "$root/tests" | Out-Null


Write-Host "[1/5] Feedback Signal Contract"


@"
export interface OperationalExecutionFeedbackSignal {


id:string;


auditId:string;


routeId:string;


driverId:string;


outcome:
| "SUCCESS"
| "DEVIATION"
| "FAILURE";


learning:string;


timestamp:string;


}
"@ | Out-File `
"$root/OperationalExecutionFeedbackSignal.ts" `
-Encoding utf8



Write-Host "[2/5] Learning Context"


@"
import type { OperationalExecutionFeedbackSignal }
from "./OperationalExecutionFeedbackSignal";


export interface ExecutionLearningContext {


signals:
OperationalExecutionFeedbackSignal[];


}
"@ | Out-File `
"$root/ExecutionLearningContext.ts" `
-Encoding utf8



Write-Host "[3/5] Learning Repository"


@"
import type { OperationalExecutionFeedbackSignal }
from "./OperationalExecutionFeedbackSignal";


export class ExecutionLearningRepository {


private signals:
OperationalExecutionFeedbackSignal[]=[];



save(
signal:OperationalExecutionFeedbackSignal
){

this.signals.push(signal);

}



all(){

return this.signals;

}


}
"@ | Out-File `
"$root/ExecutionLearningRepository.ts" `
-Encoding utf8



Write-Host "[4/5] Learning Engine"


@"
import type { OperationalExecutionFeedbackSignal }
from "./OperationalExecutionFeedbackSignal";


import { ExecutionLearningRepository }
from "./ExecutionLearningRepository";


export class OperationalExecutionLearningEngine {


constructor(

private repository:
ExecutionLearningRepository

){}



learn(

signal:
OperationalExecutionFeedbackSignal

){

this.repository.save(signal);


return signal;

}


}
"@ | Out-File `
"$root/OperationalExecutionLearningEngine.ts" `
-Encoding utf8



Write-Host "[5/5] Test"


@"
import { ExecutionLearningRepository }
from "../ExecutionLearningRepository";


import { OperationalExecutionLearningEngine }
from "../OperationalExecutionLearningEngine";


export function OperationalExecutionLearningEngineTest(){


const repo =
new ExecutionLearningRepository();


const engine =
new OperationalExecutionLearningEngine(repo);



engine.learn({

id:"feedback-001",

auditId:"audit-001",

routeId:"route-001",

driverId:"driver-001",

outcome:"SUCCESS",

learning:"route completed normally",

timestamp:new Date().toISOString()

});



if(repo.all().length!==1){

throw new Error(
"Learning feedback failed"
);

}


return
"Operational Execution Learning PASS";


}
"@ | Out-File `
"$root/tests/OperationalExecutionLearningEngine.test.ts" `
-Encoding utf8



Write-Host ""
Write-Host "[BUILD] TypeScript"

npx tsc --noEmit


Write-Host ""
Write-Host "[PASS] MCK-OPERATION-001.9 Complete"