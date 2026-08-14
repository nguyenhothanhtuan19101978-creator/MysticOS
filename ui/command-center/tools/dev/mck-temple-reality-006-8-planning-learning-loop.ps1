Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-006.8"
Write-Host " Planning Learning Improvement Loop"
Write-Host "======================================="


$root="src/core/reality/operational/planning/learning"


$folders=@(

"$root/model",

"$root/engine",

"$root/service",

"$root/memory"

)


foreach($folder in $folders){

 if(!(Test-Path $folder)){

    New-Item `
    -ItemType Directory `
    -Path $folder `
    -Force | Out-Null

 }

}


Write-Host "[1/5] Learning structure created"



@'
export interface PlanningFeedback {


assignmentId:string;


decision:string;


outcome:string;


}

'@ |
Out-File `
"$root/model/PlanningFeedback.ts" `
-Encoding utf8



@'
export interface LearningInsight {


type:string;


message:string;


confidence:number;


}

'@ |
Out-File `
"$root/model/LearningInsight.ts" `
-Encoding utf8



@'
export interface PredictionEvaluation {


prediction:string;


actual:string;


accuracy:boolean;


}

'@ |
Out-File `
"$root/model/PredictionEvaluation.ts" `
-Encoding utf8



@'
export class FeedbackAnalysisEngine {


analyze(

feedback:any

){


return {


insight:

"OPERATIONAL_PATTERN_DETECTED"


};


}


}

'@ |
Out-File `
"$root/engine/FeedbackAnalysisEngine.ts" `
-Encoding utf8



@'
export class PredictionAccuracyEngine {


evaluate(

prediction:any,

actual:any

){


return {


correct:

prediction===actual


};


}


}

'@ |
Out-File `
"$root/engine/PredictionAccuracyEngine.ts" `
-Encoding utf8



@'
export class ImprovementRecommendationEngine {


recommend(

data:any

){


return {


recommendation:

"RULE_REVIEW_REQUIRED"


};


}


}

'@ |
Out-File `
"$root/engine/ImprovementRecommendationEngine.ts" `
-Encoding utf8



@'
export class OperationalLearningService {


process(

feedback:any

){


return {


status:"LEARNING_RECORDED",

feedback


};


}


}

'@ |
Out-File `
"$root/service/OperationalLearningService.ts" `
-Encoding utf8



@'
export class PlanningLearningMemoryAdapter {


save(

record:any

){


return {


stored:true,

record


};


}


}

'@ |
Out-File `
"$root/memory/PlanningLearningMemoryAdapter.ts" `
-Encoding utf8



Write-Host "[2/5] Learning components generated"



$evidence=@{

 milestone="MCK-TEMPLE-REALITY-006.8"

 layer="OPERATIONAL_PLANNING_LEARNING_LOOP"

 status="GENERATED"

 timestamp=(Get-Date).ToString("s")

}



$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-006-8-evidence.json" `
-Encoding utf8



Write-Host "[3/5] Evidence created"



Write-Host "[4/5] TypeScript validation"

npx tsc --noEmit


if($LASTEXITCODE -ne 0){

 exit 1

}



Write-Host "[5/5] COMPLETE"


Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-006.8 PASS"
Write-Host "======================================="