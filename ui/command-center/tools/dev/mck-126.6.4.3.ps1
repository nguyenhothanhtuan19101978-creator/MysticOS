Write-Host "=== MCK-126.6.4.3 UI COMMAND BRIDGE BINDING ===" -ForegroundColor Cyan

$ErrorActionPreference = "Stop"


Write-Host "`n=== CHECKPOINT ===" -ForegroundColor Yellow

git status --short

$checkpoint = git log -1 --oneline

Write-Host "[CHECK] $checkpoint"


$target =
".\src\ui\mystic-space\binding\StrategicAwarenessCommandBridgeBinding.ts"


Write-Host "`n=== MATERIALIZATION ===" -ForegroundColor Yellow


New-Item `
-ItemType Directory `
-Force `
-Path ".\src\ui\mystic-space\binding" |
Out-Null


@'
import type {
  StrategicAwarenessCommandBridge,
  StrategicAwarenessCommandRequest,
  StrategicAwarenessCommandResult
} from "../../../core/world/constitution/StrategicAwarenessCommandBridgeContract";

import {
  strategicAwarenessCommandBridgeAdapter
} from "../../../core/world/constitution/StrategicAwarenessCommandBridgeAdapter";


export interface StrategicAwarenessCommandBinding {

  execute(
    request:
    StrategicAwarenessCommandRequest
  ):
    StrategicAwarenessCommandResult;

}


export class StrategicAwarenessCommandBridgeBinding
implements StrategicAwarenessCommandBinding {


  private readonly bridge:
    StrategicAwarenessCommandBridge;


  constructor(
    bridge:
    StrategicAwarenessCommandBridge
  ){
    this.bridge = bridge;
  }


  execute(
    request:
    StrategicAwarenessCommandRequest
  ):
  StrategicAwarenessCommandResult {

    return this.bridge.execute(
      request
    );

  }

}


export const strategicAwarenessCommandBridgeBinding =
new StrategicAwarenessCommandBridgeBinding(
  strategicAwarenessCommandBridgeAdapter
);
'@ | Set-Content $target -Encoding UTF8


Write-Host "[PASS] Binding Materialized"


Write-Host "`n=== CONSTITUTION BOUNDARY CHECK ===" -ForegroundColor Cyan


$violations =
Select-String `
-Path $target `
-Pattern `
"RuntimeStrategicPlanningEngine|RuntimeEventStream|WorldEngine"


if($violations){

    Write-Host $violations
    throw "BOUNDARY VIOLATION"
}


Write-Host "[PASS] UI Boundary Clean"


Write-Host "`n=== BUILD ===" -ForegroundColor Cyan


npm run build


if($LASTEXITCODE -ne 0){

    throw "BUILD FAILED - NO COMMIT"

}


Write-Host "`n[PASS] BUILD COMPLETE" -ForegroundColor Green


Write-Host "`n=== STATUS ===" -ForegroundColor Cyan

git status --short


Write-Host "`n=== MCK-126.6.4.3 READY FOR COMMIT ===" -ForegroundColor Green