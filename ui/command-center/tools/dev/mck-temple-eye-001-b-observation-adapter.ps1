$ErrorActionPreference = "Stop"

$Root = Get-Location

$Target =
Join-Path $Root "src/core/reality/observation"

Write-Host "================================="
Write-Host "MCK-TEMPLE-EYE-001-B"
Write-Host "Mystic Eye Observation Adapter"
Write-Host "================================="


New-Item `
-Type Directory `
-Force `
-Path $Target | Out-Null



@'
import type {
  RealityObservationRequest,
  RealityObservationResult,
} from "./RealityObservationContract";

import type {
  RealityObservationService,
} from "./RealityObservationService";


/**
 * Bridge between:
 *
 * Operational Reality
 *        |
 *        v
 * Mystic Eyes
 *
 * This adapter owns orchestration only.
 *
 * It does NOT contain:
 * - learning
 * - decision
 * - matrix
 * - memory
 */


export interface MysticEyeObservationEngine {


  inspect(
    request:
      RealityObservationRequest,
  ):
    Promise<RealityObservationResult>;

}



export class MysticEyeObservationAdapter
implements RealityObservationService {


  constructor(
    private readonly eye:
      MysticEyeObservationEngine,
  ){}



  async observe(

    request:
      RealityObservationRequest,

  ):
    Promise<RealityObservationResult> {


    return this.eye.inspect(
      request,
    );

  }

}
'@ |
Set-Content `
"$Target/MysticEyeObservationAdapter.ts" `
-Encoding UTF8



@'
export {
  MysticEyeObservationAdapter,
} from "./MysticEyeObservationAdapter";
'@ |
Set-Content `
"$Target/MysticEyeObservationAdapter.index.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "Running TypeScript guard..."

npx tsc -b --pretty false


if($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "FAILED - TypeScript regression detected"
    exit 1

}


Write-Host ""
Write-Host "================================="
Write-Host "MCK-TEMPLE-EYE-001-B COMPLETE"
Write-Host "================================="