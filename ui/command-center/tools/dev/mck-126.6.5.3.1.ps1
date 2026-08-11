$ErrorActionPreference = "Stop"

Write-Host "=== MCK-126.6.5.3.1 GOVERNANCE CONTRACT MATERIALIZATION ===" -ForegroundColor Cyan

$checkpoint = git rev-parse --short HEAD

Write-Host "[CHECK] Checkpoint: $checkpoint" -ForegroundColor Yellow


$path = ".\src\core\world\constitution\StrategicAwarenessCommandGovernanceContract.ts"


if(Test-Path $path){
    throw "ABORT: Contract already exists"
}


@'
export type StrategicAwarenessGovernanceStatus =
    | "PENDING"
    | "APPROVED"
    | "REJECTED"
    | "BLOCKED";


export type StrategicAwarenessGovernanceDecision =
    | "ALLOW"
    | "DENY"
    | "REVIEW";


export interface StrategicAwarenessGovernanceEvidenceReference {

    readonly evidenceId:string;

    readonly commandId:string;

    readonly timestamp:number;

}


export interface StrategicAwarenessCommandGovernanceResult {

    readonly governanceId:string;

    readonly status:
        StrategicAwarenessGovernanceStatus;


    readonly decision:
        StrategicAwarenessGovernanceDecision;


    readonly evidence:
        StrategicAwarenessGovernanceEvidenceReference;


    readonly reason:string;


    readonly timestamp:number;

}


export interface StrategicAwarenessCommandGovernanceGate {

    evaluate(
        evidence:
        StrategicAwarenessGovernanceEvidenceReference
    ):
        StrategicAwarenessCommandGovernanceResult;

}
'@ | Set-Content $path -Encoding UTF8


Write-Host "[PASS] Governance Contract Materialized" -ForegroundColor Green


Write-Host "`n=== BUILD ===" -ForegroundColor Cyan

npm run build

if($LASTEXITCODE -ne 0){
    throw "BUILD FAILED - NO COMMIT"
}


Write-Host "`n[PASS] BUILD COMPLETE" -ForegroundColor Green


Write-Host "`n=== STATUS ===" -ForegroundColor Cyan

git status --short


Write-Host "`n=== MCK-126.6.5.3.1 READY FOR COMMIT ===" -ForegroundColor Green