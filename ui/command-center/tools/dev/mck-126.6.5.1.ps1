Write-Host "=== MCK-126.6.5.1 COMMAND REQUEST ALIGNMENT ===" -ForegroundColor Cyan


$checkpoint = git rev-parse --short HEAD

Write-Host "[CHECK] Checkpoint: $checkpoint"


if ($checkpoint -ne "6c9d5bb2") {

    throw "ABORT: Unexpected checkpoint. Expected 6c9d5bb2"

}



$bindingPath =
".\src\ui\mystic-space\binding\StrategicAwarenessCommandSurfaceBinding.ts"


$surfacePath =
".\src\ui\mystic-space\surfaces\StrategicAwarenessCommandSurface.tsx"



Write-Host "`n=== PATCH BINDING ===" -ForegroundColor Yellow


$bindingContent =
Get-Content $bindingPath -Raw



$bindingContent =
$bindingContent -replace `
'execute\(\{\s*command:\s*\r?\n\s*"OBSERVE_STRATEGIC_STATE"\s*\}\)', `
'execute({
      commandId: crypto.randomUUID(),
      issuedAt: Date.now(),
      command: "OBSERVE_STRATEGIC_STATE"
    })'



Set-Content `
$bindingPath `
$bindingContent



Write-Host "[PASS] Binding aligned"



Write-Host "`n=== PATCH SURFACE ===" -ForegroundColor Yellow


$surfaceContent =
Get-Content $surfacePath -Raw



$surfaceContent =
$surfaceContent -replace `
'execute\(\{\s*command:\s*\r?\n\s*"OBSERVE_STRATEGIC_STATE"\s*\}\)', `
'execute({
      commandId: crypto.randomUUID(),
      issuedAt: Date.now(),
      command: "OBSERVE_STRATEGIC_STATE"
    })'



Set-Content `
$surfacePath `
$surfaceContent



Write-Host "[PASS] Surface aligned"




Write-Host "`n=== REQUEST METADATA EVIDENCE ===" -ForegroundColor Cyan


Select-String `
-Path $bindingPath,$surfacePath `
-Pattern "commandId|issuedAt|OBSERVE_STRATEGIC_STATE" |
Select-Object Path,LineNumber,Line



Write-Host "`n=== CONSTITUTION BOUNDARY CHECK ===" -ForegroundColor Cyan


Select-String `
-Path $bindingPath,$surfacePath `
-Pattern "RuntimeStrategicPlanningEngine|RuntimeEventStream|WorldEngine"



Write-Host "`n=== BUILD ===" -ForegroundColor Cyan


npm run build


if ($LASTEXITCODE -ne 0) {

    throw "BUILD FAILED - NO COMMIT"

}



Write-Host "`n[PASS] BUILD COMPLETE" -ForegroundColor Green




Write-Host "`n=== STATUS ===" -ForegroundColor Cyan


git status --short



Write-Host "`n=== MCK-126.6.5.1 READY FOR COMMIT ===" -ForegroundColor Green