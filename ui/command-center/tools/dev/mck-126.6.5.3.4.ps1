# ============================================================
# MCK-126.6.5.3.4
# Governance Evidence Integration
# Automation First
# Evidence Before Commit
# ============================================================

$ErrorActionPreference = "Stop"


Write-Host "=== MCK-126.6.5.3.4 GOVERNANCE EVIDENCE INTEGRATION ===" -ForegroundColor Cyan


$checkpoint = "REPLACE_AFTER_3.3"

Write-Host "[CHECK] Checkpoint: $checkpoint" -ForegroundColor Yellow



$targetPath =
"src/core/world/constitution/StrategicAwarenessCommandGovernanceEvidenceIntegration.ts"



Write-Host "`n=== MATERIALIZE EVIDENCE INTEGRATION ===" -ForegroundColor Cyan



$content = @'
import type {
  StrategicAwarenessCommandGovernanceResult,
  StrategicAwarenessGovernanceEvidenceReference
} from "./StrategicAwarenessCommandGovernanceContract";



export interface StrategicAwarenessCommandGovernanceEvidenceIntegration {

  createEvidenceReference(
    result:
    StrategicAwarenessCommandGovernanceResult
  ):
    StrategicAwarenessGovernanceEvidenceReference;


}



export class StrategicAwarenessCommandGovernanceEvidenceIntegrationImpl
implements StrategicAwarenessCommandGovernanceEvidenceIntegration {



  createEvidenceReference(
    result:
    StrategicAwarenessCommandGovernanceResult
  ):
  StrategicAwarenessGovernanceEvidenceReference {


    return {

      evidenceId:
        result.evidence.evidenceId,

      commandId:
        result.evidence.commandId,

      timestamp:
        result.timestamp

    };

  }


}



export const strategicAwarenessCommandGovernanceEvidenceIntegration =
new StrategicAwarenessCommandGovernanceEvidenceIntegrationImpl();

'@



Set-Content `
-Path $targetPath `
-Value $content `
-Encoding UTF8



Write-Host "[PASS] Evidence Integration Materialized" -ForegroundColor Green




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



Write-Host "`n=== MCK-126.6.5.3.4 READY FOR COMMIT ===" -ForegroundColor Green