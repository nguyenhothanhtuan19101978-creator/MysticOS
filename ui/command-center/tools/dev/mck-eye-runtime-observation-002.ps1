$ErrorActionPreference="Stop"

$Root = Get-Location

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "MCK-EYE-RUNTIME-OBSERVATION-002"
Write-Host "Runtime Behavior Observation Adapter"
Write-Host "Root: $Root"
Write-Host "==================================================" -ForegroundColor Cyan


$RuntimeDir =
"src/core/intelligence/eye/runtime"


$AdapterFile =
Join-Path `
$RuntimeDir `
"RuntimeBehaviorObservationAdapter.ts"



@'
/**
 * MCK-EYE-RUNTIME-OBSERVATION-002
 *
 * Runtime Behavior Observation Adapter
 *
 * Converts extractor output into
 * Mystic Eyes Observation Contract.
 *
 * NOTE:
 * No Runtime Behavior Matrix here.
 * Matrix belongs to Mystic Brain.
 */


import type {
 RuntimeBehaviorObservation
} from "./contracts/RuntimeBehaviorObservation";



export interface RuntimeBehaviorExtractorResult {

 readonly sourceFile?: string;

 readonly componentName?: string;

 readonly behaviors?: readonly string[];

 readonly events?: readonly string[];

 readonly dependencies?: readonly string[];

 readonly stateChanges?: readonly string[];

}




export class RuntimeBehaviorObservationAdapter {


 adapt(
  input:
   RuntimeBehaviorExtractorResult,
 ):
  RuntimeBehaviorObservation {


  return {

   sourceFile:
    input.sourceFile
    ??
    "unknown",


   componentName:
    input.componentName
    ??
    "unknown",


   behaviors:
    input.behaviors
    ??
    [],


   events:
    input.events
    ??
    [],


   dependencies:
    input.dependencies
    ??
    [],


   stateChanges:
    input.stateChanges
    ??
    [],

  };

 }


}
'@ | Set-Content `
-Encoding UTF8 `
$AdapterFile



$IndexFile =
Join-Path `
$RuntimeDir `
"index.ts"



if(Test-Path $IndexFile)
{

$content =
Get-Content $IndexFile -Raw


if(
$content -notmatch "RuntimeBehaviorObservationAdapter"
)
{

$content += @"


export {
 RuntimeBehaviorObservationAdapter
} from "./RuntimeBehaviorObservationAdapter";
"@


Set-Content `
-Encoding UTF8 `
$IndexFile `
$content

}

}



Write-Host ""
Write-Host "Created:" -ForegroundColor Green
Write-Host $AdapterFile


Write-Host ""
Write-Host "Running TypeScript validation..." -ForegroundColor Yellow


npx tsc --noEmit


if($LASTEXITCODE -ne 0)
{
 Write-Host "FAILED" -ForegroundColor Red
 exit 1
}



Write-Host ""
Write-Host "==================================================" -ForegroundColor Green
Write-Host "MCK-EYE-RUNTIME-OBSERVATION-002 COMPLETE"
Write-Host "Observation Adapter ready."
Write-Host "Runtime Behavior Matrix remains Mystic Brain responsibility."
Write-Host "==================================================" -ForegroundColor Green