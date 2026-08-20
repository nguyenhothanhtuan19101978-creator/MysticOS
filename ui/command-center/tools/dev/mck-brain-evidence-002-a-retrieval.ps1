$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "================================="
Write-Host "MCK-BRAIN-EVIDENCE-002-A"
Write-Host "Evidence Retrieval Intelligence"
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
Write-Host "Running retrieval tests..."


npx vitest run src/core/brain/evidence



if($LASTEXITCODE -ne 0)
{

 Write-Host ""
 Write-Host "FAILED - Retrieval regression"

 exit 1

}



Write-Host ""
Write-Host "PASS - MCK-BRAIN-EVIDENCE-002-A"

exit 0