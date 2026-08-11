# ============================================================
# MCK-126.6.5.3.3
# Governance Execution Gate Materialization
# Automation First
# Evidence Before Commit
# ============================================================

$ErrorActionPreference = "Stop"


Write-Host "=== MCK-126.6.5.3.3 GOVERNANCE EXECUTION GATE ===" -ForegroundColor Cyan


$checkpoint = "ddd5ace8"

Write-Host "[CHECK] Checkpoint: $checkpoint" -ForegroundColor Yellow



$targetPath =
"src/core/world/constitution/StrategicAwarenessCommandGovernanceExecutionGate.ts"



Write-Host "`n=== MATERIALIZE EXECUTION GATE ===" -ForegroundColor Cyan



$content = @'
import type {
  StrategicAwarenessCommandGovernanceResult,
  StrategicAwarenessGovernanceEvidenceReference
} from "./StrategicAwarenessCommandGovernanceContract";

import {
  strategicAwarenessCommandGovernanceEvaluationAdapter
} from "./StrategicAwarenessCommandGovernanceEvaluationAdapter";



export interface StrategicAwarenessCommandGovernanceExecutionGate {

  execute(
    evidence:
    StrategicAwarenessGovernanceEvidenceReference
  ):
    StrategicAwarenessCommandGovernanceResult;

}



export class StrategicAwarenessCommandGovernanceExecutionGateImpl
implements StrategicAwarenessCommandGovernanceExecutionGate {


  execute(
    evidence:
    StrategicAwarenessGovernanceEvidenceReference
  ):
  StrategicAwarenessCommandGovernanceResult {


    const evaluation =
      strategicAwarenessCommandGovernanceEvaluationAdapter
        .evaluate(evidence);



    if (
      evaluation.decision !== "ALLOW"
    ) {

      return {

        ...evaluation,

        status:
          "BLOCKED",

        reason:
          "Governance execution gate blocked command."

      };

    }



    return {

      ...evaluation,

      status:
        "APPROVED",

      reason:
        "Governance execution gate approved command."

    };

  }

}



export const strategicAwarenessCommandGovernanceExecutionGate =
new StrategicAwarenessCommandGovernanceExecutionGateImpl();

'@



Set-Content `
-Path $targetPath `
-Value $content `
-Encoding UTF8



Write-Host "[PASS] Execution Gate Materialized" -ForegroundColor Green



Write-Host "`n=== CONSTITUTION BOUNDARY CHECK ===" -ForegroundColor Cyan



$boundaryViolation =
Select-String `
-Path $targetPath `
-Pattern `
"RuntimeStrategicPlanningEngine|RuntimeEventStream|WorldEngine|React"



if ($boundaryViolation) {

    $boundaryViolation

    throw "CONSTITUTION BOUNDARY FAILED"

}



Write-Host "[PASS] Governance Boundary Clean" -ForegroundColor Green




Write-Host "`n=== BUILD ===" -ForegroundColor Cyan



npm run build



if ($LASTEXITCODE -ne 0) {

    throw "BUILD FAILED - NO COMMIT"

}



Write-Host "`n[PASS] BUILD COMPLETE" -ForegroundColor Green




Write-Host "`n=== STATUS ===" -ForegroundColor Cyan


git status --short



Write-Host "`n=== MCK-126.6.5.3.3 READY FOR COMMIT ===" -ForegroundColor Green