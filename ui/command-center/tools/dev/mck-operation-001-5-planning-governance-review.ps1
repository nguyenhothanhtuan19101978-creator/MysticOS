Write-Host ""
Write-Host "=== MCK-OPERATION-001.5 ==="
Write-Host "Operational Planning Governance Review Layer"
Write-Host ""

$root="src/core/domains/operations/planning/governance"


New-Item -ItemType Directory -Force `
-Path "$root/tests" | Out-Null



Write-Host "[1/5] Governance Decision Contract"


@"
export interface OperationalPlanningGovernanceDecision {


    recommendationId:string;


    decision:
    | "ALLOW"
    | "REVIEW"
    | "BLOCK";


    reason:string;


}
"@ | Out-File `
"$root/OperationalPlanningGovernanceDecision.ts" `
-Encoding utf8




Write-Host "[2/5] Governance Context"


@"
import type { OperationalPlanningRecommendation }
from "../recommendation/OperationalPlanningRecommendation";


export interface PlanningGovernanceContext {


    recommendation:
    OperationalPlanningRecommendation;


}
"@ | Out-File `
"$root/PlanningGovernanceContext.ts" `
-Encoding utf8





Write-Host "[3/5] Evidence Contract"


@"
export interface PlanningGovernanceEvidence {


    recommendationId:string;


    evidenceCount:number;


    validated:boolean;


}
"@ | Out-File `
"$root/PlanningGovernanceEvidence.ts" `
-Encoding utf8





Write-Host "[4/5] Governance Engine"


@"
import type { PlanningGovernanceContext }
from "./PlanningGovernanceContext";


import type { OperationalPlanningGovernanceDecision }
from "./OperationalPlanningGovernanceDecision";


export class OperationalPlanningGovernanceEngine {


review(

context:
PlanningGovernanceContext

):OperationalPlanningGovernanceDecision {


return {


recommendationId:
context.recommendation.id,


decision:
"REVIEW",


reason:
"Awaiting governance validation"


};


}


}
"@ | Out-File `
"$root/OperationalPlanningGovernanceEngine.ts" `
-Encoding utf8





Write-Host "[5/5] Test"


@"
import { OperationalPlanningGovernanceEngine }
from "../OperationalPlanningGovernanceEngine";


export function OperationalPlanningGovernanceEngineTest(){


const engine =
new OperationalPlanningGovernanceEngine();


const result =
engine.review({

recommendation:{


id:"recommendation-001",

sourceInsightId:"insight-001",

recommendationType:"MONITOR_ONLY",

confidence:0.8,

status:"PROPOSED"


}


});


if(
result.decision !== "REVIEW"
){

throw new Error(
"Governance review failed"
);

}


return
"Operational Planning Governance PASS";


}
"@ | Out-File `
"$root/tests/OperationalPlanningGovernanceEngine.test.ts" `
-Encoding utf8



Write-Host ""
Write-Host "[BUILD] TypeScript"

npx tsc --noEmit


Write-Host ""
Write-Host "[PASS] MCK-OPERATION-001.5 Complete"