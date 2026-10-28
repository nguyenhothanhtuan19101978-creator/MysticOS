# ============================================================
# MCK-126.6.5.3.2
# Governance Evaluation Adapter Materialization
# Automation First
# Evidence Before Commit
# ============================================================

$ErrorActionPreference = "Stop"

Write-Host "=== MCK-126.6.5.3.2 GOVERNANCE EVALUATION ADAPTER ===" -ForegroundColor Cyan


$checkpoint = "f40a827b"

Write-Host "[CHECK] Checkpoint: $checkpoint" -ForegroundColor Yellow


$adapterPath =
"src/core/world/constitution/StrategicAwarenessCommandGovernanceEvaluationAdapter.ts"


Write-Host "`n=== MATERIALIZE ADAPTER ===" -ForegroundColor Cyan


$adapterContent = @'
import type {
  StrategicAwarenessCommandGovernanceResult,
  StrategicAwarenessGovernanceEvidenceReference,
  StrategicAwarenessCommandGovernanceGate
} from "./StrategicAwarenessCommandGovernanceContract";


export interface StrategicAwarenessCommandGovernanceEvaluationAdapter
extends StrategicAwarenessCommandGovernanceGate {}



export class StrategicAwarenessCommandGovernanceEvaluationAdapterImpl
implements StrategicAwarenessCommandGovernanceEvaluationAdapter {


  evaluate(
    evidence:
    StrategicAwarenessGovernanceEvidenceReference
  ):
  StrategicAwarenessCommandGovernanceResult {


    const approved =
      evidence.commandId.length > 0;


    return {

      governanceId:
        crypto.randomUUID(),

      status:
        approved
          ? "APPROVED"
          : "REJECTED",

      decision:
        approved
          ? "ALLOW"
          : "DENY",

      evidence,

      reason:
        approved
          ? "Strategic awareness command passed governance evaluation."
          : "Command evidence rejected.",

      timestamp:
        Date.now()

    };

  }

}


export const strategicAwarenessCommandGovernanceEvaluationAdapter =
new StrategicAwarenessCommandGovernanceEvaluationAdapterImpl();

'@


Set-Content `
-Path $adapterPath `
-Value $adapterContent `
-Encoding UTF8


Write-Host "[PASS] Adapter Materialized" -ForegroundColor Green



Write-Host "`n=== CONSTITUTION BOUNDARY CHECK ===" -ForegroundColor Cyan


$violation =
Select-String `
-Path $adapterPath `
-Pattern `
"RuntimeStrategicPlanningEngine|WorldEngine|RuntimeEventStream|React"


if ($violation) {

    $violation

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


Write-Host "`n=== MCK-126.6.5.3.2 READY FOR COMMIT ===" -ForegroundColor Green