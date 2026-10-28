# ============================================================
# MCK-126.6.5.4
# Strategic Awareness Command Governance Runtime Integration
# Automation First
# Evidence Before Commit
# ============================================================

$ErrorActionPreference = "Stop"


Write-Host "=== MCK-126.6.5.4 GOVERNANCE RUNTIME INTEGRATION ===" -ForegroundColor Cyan


$checkpoint = "INSERT_CURRENT_HEAD"

Write-Host "[CHECK] Checkpoint: $checkpoint" -ForegroundColor Yellow



$targetPath =
"src/core/world/constitution/StrategicAwarenessCommandGovernanceRuntimeIntegration.ts"



Write-Host "`n=== MATERIALIZE RUNTIME INTEGRATION ===" -ForegroundColor Cyan



$content = @'
import type {
  StrategicAwarenessCommandGovernanceResult
} from "./StrategicAwarenessCommandGovernanceContract";

import {
  strategicAwarenessCommandGovernanceExecutionGate
} from "./StrategicAwarenessCommandGovernanceExecutionGate";



export interface StrategicAwarenessCommandGovernanceRuntimeIntegration {

  process(
    evidence:
    Parameters<
      typeof strategicAwarenessCommandGovernanceExecutionGate.execute
    >[0]
  ):
    StrategicAwarenessCommandGovernanceResult;

}



export class StrategicAwarenessCommandGovernanceRuntimeIntegrationImpl
implements StrategicAwarenessCommandGovernanceRuntimeIntegration {



  process(
    evidence:
    Parameters<
      typeof strategicAwarenessCommandGovernanceExecutionGate.execute
    >[0]
  ):
  StrategicAwarenessCommandGovernanceResult {


    return (
      strategicAwarenessCommandGovernanceExecutionGate
        .execute(evidence)
    );

  }

}



export const strategicAwarenessCommandGovernanceRuntimeIntegration =
new StrategicAwarenessCommandGovernanceRuntimeIntegrationImpl();

'@



Set-Content `
-Path $targetPath `
-Value $content `
-Encoding UTF8



Write-Host "[PASS] Runtime Integration Materialized" -ForegroundColor Green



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



Write-Host "`n=== MCK-126.6.5.4 READY FOR COMMIT ===" -ForegroundColor Green