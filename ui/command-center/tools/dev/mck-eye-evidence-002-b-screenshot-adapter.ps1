$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "================================="
Write-Host "MCK-EYE-EVIDENCE-002-B"
Write-Host "Screenshot Runtime Evidence Adapter"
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
 Write-Host "FAILED - TypeScript regression"

 exit 1

}



Write-Host ""
Write-Host "PASS - Screenshot Evidence Adapter"

exit 0