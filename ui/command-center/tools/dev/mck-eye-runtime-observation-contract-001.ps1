$ErrorActionPreference="Stop"

$Root = Get-Location

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "MCK-EYE-RUNTIME-OBSERVATION-CONTRACT-001"
Write-Host "Root: $Root"
Write-Host "==================================================" -ForegroundColor Cyan


$ContractDir =
"src/core/intelligence/eye/runtime/contracts"

New-Item `
 -ItemType Directory `
 -Force `
 -Path $ContractDir `
 | Out-Null


$ContractFile =
Join-Path `
 $ContractDir `
 "RuntimeBehaviorObservation.ts"



@'
/**
 * MCK-EYE-RUNTIME-OBSERVATION-001
 *
 * Runtime Behavior Observation Contract
 *
 * Boundary between:
 *
 * Mystic Eyes
 *        |
 *        v
 * Runtime Observation
 *        |
 *        v
 * Mystic Brain (future)
 *
 * NOTE:
 * This is NOT Runtime Behavior Matrix.
 * Matrix belongs to Mystic Brain future learning layer.
 */


export interface RuntimeBehaviorObservation {


 /**
  * Source file observed
  */
 readonly sourceFile:
  string;



 /**
  * React/component identity
  */
 readonly componentName:
  string;



 /**
  * Detected runtime behaviors
  */
 readonly behaviors:
  readonly string[];



 /**
  * Events discovered
  */
 readonly events:
  readonly string[];



 /**
  * External dependencies
  */
 readonly dependencies:
  readonly string[];



 /**
  * Optional state transitions
  */
 readonly stateChanges:
  readonly string[];

}
'@ | Set-Content `
-Encoding UTF8 `
$ContractFile



$IndexFile =
"src/core/intelligence/eye/runtime/index.ts"


if(Test-Path $IndexFile){

$content =
Get-Content $IndexFile -Raw


if(
$content -notmatch "RuntimeBehaviorObservation"
){

$content += @"


export type {
 RuntimeBehaviorObservation
} from "./contracts/RuntimeBehaviorObservation";
"@

Set-Content `
-Encoding UTF8 `
$IndexFile `
$content

}

}



Write-Host ""
Write-Host "Contract created:" -ForegroundColor Green
Write-Host $ContractFile

Write-Host ""
Write-Host "Running TypeScript check..." -ForegroundColor Yellow


npx tsc --noEmit


if($LASTEXITCODE -ne 0){

 Write-Host ""
 Write-Host "TypeScript failed" -ForegroundColor Red
 exit 1

}


Write-Host ""
Write-Host "==================================================" -ForegroundColor Green
Write-Host "MCK-EYE-RUNTIME-OBSERVATION-001 COMPLETE"
Write-Host "Runtime Behavior Matrix remains deferred to Mystic Brain."
Write-Host "==================================================" -ForegroundColor Green