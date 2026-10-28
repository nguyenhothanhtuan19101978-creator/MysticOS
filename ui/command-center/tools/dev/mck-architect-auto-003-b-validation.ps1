$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "================================="
Write-Host "MCK-ARCHITECT-AUTO-003-B"
Write-Host "Autonomous Repair Validation Gate"
Write-Host "================================="
Write-Host ""


$Root =
Resolve-Path (
 Join-Path $PSScriptRoot "..\.."
)


Set-Location $Root



Write-Host "Running TypeScript guard..."


npx tsc -b --pretty false



if($LASTEXITCODE -ne 0)
{

 Write-Host ""
 Write-Host "FAILED - Repair Validation regression"

 exit 1

}



Write-Host ""
Write-Host "PASS - Autonomous Repair Validation Gate"

exit 0
