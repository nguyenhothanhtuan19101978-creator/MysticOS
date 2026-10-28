# ============================================================
# MCK-126.6.6.1
# Strategic Awareness Intelligence Surface Contract
# Automation First
# Evidence Before Commit
# ============================================================

$ErrorActionPreference = "Stop"


Write-Host "=== MCK-126.6.6.1 INTELLIGENCE SURFACE CONTRACT ===" -ForegroundColor Cyan


$checkpoint = git rev-parse --short HEAD

Write-Host "[CHECK] Checkpoint: $checkpoint" -ForegroundColor Yellow



$target =
"src/core/world/constitution/StrategicAwarenessIntelligenceSurfaceContract.ts"



$content = @'
export type StrategicAwarenessIntelligenceLevel =
    "OBSERVING"
    | "ACTIVE"
    | "CRITICAL";


export interface StrategicAwarenessIntelligenceMetric {

    readonly id:string;

    readonly name:string;

    readonly value:number;

    readonly status:
        "HEALTHY"
        | "WARNING"
        | "CRITICAL";

}



export interface StrategicAwarenessIntelligenceSignal {

    readonly signalId:string;

    readonly source:string;

    readonly message:string;

    readonly timestamp:number;

}



export interface StrategicAwarenessIntelligenceSurface {


    readonly surfaceId:string;


    readonly intelligenceLevel:
        StrategicAwarenessIntelligenceLevel;


    readonly metrics:
        StrategicAwarenessIntelligenceMetric[];


    readonly signals:
        StrategicAwarenessIntelligenceSignal[];


    readonly timestamp:number;

}



export interface StrategicAwarenessIntelligenceSurfaceProvider {


    getSurface():
        StrategicAwarenessIntelligenceSurface;

}

'@



Set-Content `
-Path $target `
-Value $content `
-Encoding UTF8



Write-Host "[PASS] Intelligence Surface Contract Materialized" -ForegroundColor Green



Write-Host "`n=== CONSTITUTION BOUNDARY CHECK ===" -ForegroundColor Cyan


$violation =
Select-String `
-Path $target `
-Pattern `
"RuntimeStrategicPlanningEngine|RuntimeEventStream|WorldEngine|React"



if($violation){

    $violation

    throw "BOUNDARY FAILED"

}



Write-Host "[PASS] Constitution Boundary Clean" -ForegroundColor Green



Write-Host "`n=== BUILD ===" -ForegroundColor Cyan


npm run build



if($LASTEXITCODE -ne 0){

    throw "BUILD FAILED - NO COMMIT"

}



Write-Host "`n[PASS] BUILD COMPLETE" -ForegroundColor Green



Write-Host "`n=== STATUS ===" -ForegroundColor Cyan

git status --short



Write-Host "`n=== MCK-126.6.6.1 READY FOR COMMIT ===" -ForegroundColor Green