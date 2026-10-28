$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "================================="
Write-Host "MCK-BRAIN-EVIDENCE-001-C"
Write-Host "Evidence Memory Store"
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
Write-Host "Running evidence memory tests..."


npx vitest run src/core/brain/evidence



if($LASTEXITCODE -ne 0)
{

 Write-Host ""
 Write-Host "FAILED - Evidence Memory regression"

 exit 1

}



Write-Host ""
Write-Host "PASS - MCK-BRAIN-EVIDENCE-001-C"

exit 0