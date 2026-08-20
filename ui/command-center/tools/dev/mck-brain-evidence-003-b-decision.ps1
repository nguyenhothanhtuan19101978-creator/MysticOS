$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "================================="
Write-Host "MCK-BRAIN-EVIDENCE-003-B"
Write-Host "Evidence Decision Intelligence"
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
 Write-Host "FAILED - Evidence Decision regression"

 exit 1

}


Write-Host ""
Write-Host "PASS - Evidence Decision Intelligence"

exit 0