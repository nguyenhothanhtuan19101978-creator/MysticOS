$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-024 ==="
Write-Host "Reality Civilization Decision Intelligence Layer"
Write-Host ""


$dirs=@(

"src/core/spatial/reality/decision",
"src/core/spatial/reality/decision/runtime",
"src/core/spatial/reality/decision/evaluation",
"src/core/spatial/reality/decision/governance",
"src/core/spatial/reality/decision/tests",
"src/ui/mystic-space/intelligence/reality/decision",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/6] Decision Contracts"



@'
export interface RealityDecisionEvidence {


civilizationId:string;


source:string;


confidence:number;


impact:number;


timestamp:number;


}
'@ | Set-Content `
"src/core/spatial/reality/decision/RealityDecisionEvidence.ts"



@'
export interface RealityDecisionContext {


civilizationId:string;


evidenceScore:number;


priority:number;


risk:number;


timestamp:number;


}
'@ | Set-Content `
"src/core/spatial/reality/decision/RealityDecisionContext.ts"



@'
export interface RealityDecisionRecommendation {


civilizationId:string;


decision:
| "observe"
| "proceed"
| "reconsider";


confidence:number;


requiresGovernance:boolean;


timestamp:number;


}
'@ | Set-Content `
"src/core/spatial/reality/decision/RealityDecisionRecommendation.ts"



Write-Host "[2/6] Evaluation Engine"



@'
export class RealityDecisionEvaluationEngine {


static evaluate(
evidence:any[]
){


const score =
evidence.length
?
evidence.reduce(
(sum,item)=>
sum+
(
item.confidence*
item.impact
),
0
)/evidence.length
:
0;



return {


evidenceScore:
score,


timestamp:
Date.now()


};


}

}
'@ | Set-Content `
"src/core/spatial/reality/decision/evaluation/RealityDecisionEvaluationEngine.ts"



Write-Host "[3/6] Decision Runtime"



@'
import {
RealityDecisionEvaluationEngine
}
from "../evaluation/RealityDecisionEvaluationEngine";


export class RealityDecisionIntelligenceRuntime {


analyze(
evidence:any[]
){


const result =
RealityDecisionEvaluationEngine.evaluate(
evidence
);



return {


decision:
result.evidenceScore>0.8
?
"proceed"
:
result.evidenceScore>0.4
?
"reconsider"
:
"observe",


confidence:
result.evidenceScore,


requiresGovernance:true,


timestamp:
result.timestamp


};


}

}
'@ | Set-Content `
"src/core/spatial/reality/decision/runtime/RealityDecisionIntelligenceRuntime.ts"



Write-Host "[4/6] Governance Boundary"



@'
export class RealityDecisionGovernanceBoundary {


static validate(
recommendation:any
){


return {


approved:false,


requiresReview:
recommendation.requiresGovernance,


reason:
"decision intelligence requires governance gate",


recommendation

};


}

}
'@ | Set-Content `
"src/core/spatial/reality/decision/governance/RealityDecisionGovernanceBoundary.ts"



Write-Host "[5/6] UI Surface"



@'
export interface RealityDecisionIntelligenceSurfaceState {


civilizationId:string;


decision:string;


confidence:number;


visible:boolean;


}
'@ | Set-Content `
"src/ui/mystic-space/intelligence/reality/decision/RealityDecisionIntelligenceSurfaceState.ts"



Write-Host "[6/6] Evidence"



@"
{
 "mck":"MCK-SPATIAL-REALITY-024",
 "name":"Reality Civilization Decision Intelligence Layer",
 "status":"implemented"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-reality-024.json"



Write-Host ""
Write-Host "=== VALIDATION ==="


npx tsc --noEmit

npm run build

npx tsx tools/architecture/run.ts


Write-Host ""
Write-Host "MCK-SPATIAL-REALITY-024 COMPLETE"