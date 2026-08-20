$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "================================="
Write-Host "MCK-ARCHITECT-AUTO-003-A"
Write-Host "Architecture Auto Repair Recommendation"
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
 Write-Host "FAILED - Auto Repair regression"

 exit 1

}



Write-Host ""
Write-Host "PASS - Architecture Auto Repair Recommendation"

exit 0