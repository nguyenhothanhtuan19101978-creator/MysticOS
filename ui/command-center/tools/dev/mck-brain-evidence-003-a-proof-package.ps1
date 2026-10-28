$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "================================="
Write-Host "MCK-BRAIN-EVIDENCE-003-A"
Write-Host "Reality Proof Package Aggregator"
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
 Write-Host "FAILED - Brain Evidence regression"

 exit 1

}



Write-Host ""
Write-Host "PASS - Reality Proof Package Aggregator"

exit 0