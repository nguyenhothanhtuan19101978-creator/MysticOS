$ErrorActionPreference = "Stop"

$Root = Get-Location

$Path = Join-Path $Root "src/core/reality/observation"

Write-Host "================================="
Write-Host "MCK-TEMPLE-EYE-001-A"
Write-Host "Observation Contract Layer"
Write-Host "================================="

New-Item -ItemType Directory -Force -Path $Path | Out-Null


@'
export const REALITY_OBSERVATION_CONTRACT_VERSION =
  "1.0" as const;


export type RealityObservationTarget =
  | "FILE"
  | "COMPONENT"
  | "ARCHITECTURE"
  | "RUNTIME";


export interface RealityObservationRequest {

  target:
    RealityObservationTarget;

  path:
    string;

  reason:
    string;

}


export interface RealityObservationArtifact {

  path:
    string;

  type:
    string;

  contentHash?:
    string;

}


export interface RealityObservationResult {

  success:
    boolean;

  request:
    RealityObservationRequest;

  artifacts:
    RealityObservationArtifact[];

  findings:
    string[];

  confidence:
    number;

}
'@ | Set-Content `
"$Path/RealityObservationContract.ts" `
-Encoding UTF8


@'
import type {
  RealityObservationRequest,
  RealityObservationResult,
} from "./RealityObservationContract";


export interface RealityObservationService {

  observe(
    request:
      RealityObservationRequest,
  ):
    Promise<RealityObservationResult>;

}
'@ | Set-Content `
"$Path/RealityObservationService.ts" `
-Encoding UTF8


@'
export {
  REALITY_OBSERVATION_CONTRACT_VERSION,
} from "./RealityObservationContract";


export type {
  RealityObservationRequest,
  RealityObservationResult,
  RealityObservationTarget,
} from "./RealityObservationContract";


export type {
  RealityObservationService,
} from "./RealityObservationService";
'@ | Set-Content `
"$Path/index.ts" `
-Encoding UTF8


Write-Host ""
Write-Host "Running TypeScript verification..."

npx tsc -b --pretty false


if ($LASTEXITCODE -ne 0) {
    Write-Host "FAILED: TypeScript"
    exit 1
}


Write-Host ""
Write-Host "================================="
Write-Host "MCK-TEMPLE-EYE-001-A COMPLETE"
Write-Host "================================="