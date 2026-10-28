# ============================================================
# MCK-126.6.5.5
# Strategic Awareness Command Governance Runtime Validation
# Automation First
# Evidence Before Commit
# ============================================================

$ErrorActionPreference = "Stop"


Write-Host "=== MCK-126.6.5.5 GOVERNANCE RUNTIME VALIDATION ===" -ForegroundColor Cyan


$checkpoint = "REPLACE_WITH_CURRENT_HEAD"

Write-Host "[CHECK] Checkpoint: $checkpoint" -ForegroundColor Yellow



$targetPath =
"src/core/world/constitution/StrategicAwarenessCommandGovernanceRuntimeValidation.ts"



Write-Host "`n=== MATERIALIZE VALIDATION ===" -ForegroundColor Cyan



$content = @'
import type {
  StrategicAwarenessCommandGovernanceResult
} from "./StrategicAwarenessCommandGovernanceContract";



export interface StrategicAwarenessCommandGovernanceRuntimeValidation {

  validate(
    result:
    StrategicAwarenessCommandGovernanceResult
  ):
    StrategicAwarenessGovernanceRuntimeValidationEvidence;

}



export interface StrategicAwarenessGovernanceRuntimeValidationEvidence {

  readonly validationId:string;

  readonly governanceId:string;

  readonly passed:boolean;

  readonly observation:string;

  readonly timestamp:number;

}



export class StrategicAwarenessCommandGovernanceRuntimeValidationImpl
implements StrategicAwarenessCommandGovernanceRuntimeValidation {



  validate(
    result:
    StrategicAwarenessCommandGovernanceResult
  ):
  StrategicAwarenessGovernanceRuntimeValidationEvidence {


    return {

      validationId:
        crypto.randomUUID(),


      governanceId:
        result.governanceId,


      passed:
        result.decision === "ALLOW",


      observation:
        result.decision === "ALLOW"
          ? "Governance runtime validation passed."
          : "Governance runtime validation requires review.",


      timestamp:
        Date.now()

    };

  }


}



export const strategicAwarenessCommandGovernanceRuntimeValidation =
new StrategicAwarenessCommandGovernanceRuntimeValidationImpl();

'@



Set-Content `
-Path $targetPath `
-Value $content `
-Encoding UTF8



Write-Host "[PASS] Validation Layer Materialized" -ForegroundColor Green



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



Write-Host "`n=== MCK-126.6.5.5 READY FOR COMMIT ===" -ForegroundColor Green