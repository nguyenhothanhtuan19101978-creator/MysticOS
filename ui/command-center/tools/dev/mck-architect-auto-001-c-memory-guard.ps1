# =====================================================
# MCK-ARCHITECT-AUTO-001-C
# Architect Recommendation Memory Guard
# =====================================================


$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "================================="
Write-Host "MCK-ARCHITECT-AUTO-001-C"
Write-Host "Architect Recommendation Memory"
Write-Host "================================="
Write-Host ""


$Root =
Resolve-Path (
Join-Path $PSScriptRoot "..\.."
)


Set-Location $Root



Write-Host "Running TypeScript guard..."
Write-Host ""


npx tsc -b --pretty false


if($LASTEXITCODE -ne 0)
{

Write-Host "FAILED - TypeScript regression"
exit 1

}


$RequiredFiles=@(

"src/core/architecture/memory/ArchitectRecommendationContract.ts",

"src/core/architecture/memory/ArchitectRecommendationMemory.ts"

)



foreach($file in $RequiredFiles)
{

if(!(Test-Path $file))
{

Write-Host ""
Write-Host "FAILED - Missing:"
Write-Host $file
exit 1

}

}



Write-Host ""
Write-Host "PASS - Architect Memory Bridge"
Write-Host ""

exit 0