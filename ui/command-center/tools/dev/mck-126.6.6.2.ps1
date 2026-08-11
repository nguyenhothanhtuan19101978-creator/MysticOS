# ============================================================
# MCK-126.6.6.2
# Strategic Awareness Intelligence Surface Adapter
# Automation First
# Evidence Before Commit
# ============================================================

$ErrorActionPreference = "Stop"


Write-Host "=== MCK-126.6.6.2 INTELLIGENCE SURFACE ADAPTER ===" -ForegroundColor Cyan


$checkpoint = git rev-parse --short HEAD

Write-Host "[CHECK] Checkpoint: $checkpoint" -ForegroundColor Yellow



$target =
"src/core/world/constitution/StrategicAwarenessIntelligenceSurfaceAdapter.ts"



Write-Host "`n=== MATERIALIZE ADAPTER ===" -ForegroundColor Cyan



$content = @'
import type {
    StrategicAwarenessGovernanceRuntimeValidationEvidence
} from "./StrategicAwarenessCommandGovernanceRuntimeValidation";


import type {
    StrategicAwarenessIntelligenceSurface,
    StrategicAwarenessIntelligenceSurfaceProvider
} from "./StrategicAwarenessIntelligenceSurfaceContract";



export class StrategicAwarenessIntelligenceSurfaceAdapter
implements StrategicAwarenessIntelligenceSurfaceProvider {



    private evidence:
    StrategicAwarenessGovernanceRuntimeValidationEvidence | null = null;



    updateEvidence(
        evidence:
        StrategicAwarenessGovernanceRuntimeValidationEvidence
    ): void {

        this.evidence = evidence;

    }



    getSurface():
    StrategicAwarenessIntelligenceSurface {


        return {


            surfaceId:
                "STRATEGIC_AWARENESS_INTELLIGENCE_SURFACE",


            intelligenceLevel:
                this.evidence?.passed
                    ? "ACTIVE"
                    : "CRITICAL",



            metrics: [

                {

                    id:
                        "GOVERNANCE_VALIDATION",

                    name:
                        "Governance Runtime Validation",

                    value:
                        this.evidence?.passed
                            ? 1
                            : 0,

                    status:
                        this.evidence?.passed
                            ? "HEALTHY"
                            : "CRITICAL"

                }

            ],



            signals: [

                {

                    signalId:
                        this.evidence?.validationId
                        ??
                        "NO_SIGNAL",


                    source:
                        "GOVERNANCE_RUNTIME",


                    message:
                        this.evidence?.observation
                        ??
                        "No governance evidence available.",


                    timestamp:
                        Date.now()

                }

            ],



            timestamp:
                Date.now()

        };

    }

}



export const strategicAwarenessIntelligenceSurfaceAdapter =
new StrategicAwarenessIntelligenceSurfaceAdapter();

'@



Set-Content `
-Path $target `
-Value $content `
-Encoding UTF8



Write-Host "[PASS] Adapter Materialized" -ForegroundColor Green



Write-Host "`n=== CONSTITUTION BOUNDARY CHECK ===" -ForegroundColor Cyan



$violation =
Select-String `
-Path $target `
-Pattern `
"RuntimeStrategicPlanningEngine|RuntimeEventStream|WorldEngine|React"



if($violation){

    $violation

    throw "CONSTITUTION BOUNDARY FAILED"

}



Write-Host "[PASS] Intelligence Boundary Clean" -ForegroundColor Green



Write-Host "`n=== BUILD ===" -ForegroundColor Cyan


npm run build



if($LASTEXITCODE -ne 0){

    throw "BUILD FAILED - NO COMMIT"

}



Write-Host "`n[PASS] BUILD COMPLETE" -ForegroundColor Green



Write-Host "`n=== STATUS ===" -ForegroundColor Cyan


git status --short



Write-Host "`n=== MCK-126.6.6.2 READY FOR COMMIT ===" -ForegroundColor Green