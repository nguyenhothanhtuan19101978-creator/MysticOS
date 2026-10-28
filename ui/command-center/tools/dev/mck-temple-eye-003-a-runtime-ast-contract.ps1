$ErrorActionPreference = "Stop"

Write-Host "================================="
Write-Host "MCK-TEMPLE-EYE-003-A"
Write-Host "Mystic Eye Runtime AST Contract"
Write-Host "================================="

$root = Resolve-Path "$PSScriptRoot\..\.."

$file = Join-Path `
    $root `
    "src/core/reality/observation/MysticEyeRuntimeAstContract.ts"


@'
/**
 * MCK-TEMPLE-EYE-003-A
 *
 * Mystic Eye Runtime AST Observation Contract
 *
 * Responsibility:
 * - Describe observed runtime AST reality
 * - No decision
 * - No learning
 * - No matrix
 * - No repair
 *
 * Owner:
 * Mystic Eye Observation Layer
 */

export const MYSTIC_EYE_RUNTIME_AST_SCHEMA_VERSION =
  "1.0" as const;


export type MysticEyeRuntimeSignalType =
  | "COMPONENT"
  | "HOOK"
  | "STATE"
  | "EVENT"
  | "EFFECT"
  | "UNKNOWN";


export interface MysticEyeRuntimeSignal {

  type:
    MysticEyeRuntimeSignalType;

  name:
    string;

  location?:
    string;

}



export interface MysticEyeRuntimeAstObservation {

  schemaVersion:
    typeof MYSTIC_EYE_RUNTIME_AST_SCHEMA_VERSION;


  filePath:
    string;


  language:
    string;


  imports:
    string[];


  exports:
    string[];


  components:
    string[];


  hooks:
    string[];


  runtimeSignals:
    MysticEyeRuntimeSignal[];

}
'@ | Set-Content `
    -Encoding UTF8 `
    $file


Write-Host ""
Write-Host "Created:"
Write-Host $file


Write-Host ""
Write-Host "Running TypeScript guard..."

npx tsc -b --pretty false

if ($LASTEXITCODE -ne 0) {
    throw "FAILED - TypeScript regression"
}


Write-Host ""
Write-Host "PASS - MCK-TEMPLE-EYE-003-A"