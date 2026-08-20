# =====================================================
# MCK-ARCHITECT-AUTO-002-A
#
# Architect Brain Decision Connector
# =====================================================


$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "================================="
Write-Host "MCK-ARCHITECT-AUTO-002-A"
Write-Host "Architect Brain Decision Connector"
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

Write-Host ""
Write-Host "FAILED - TypeScript regression"
exit 1

}



$RequiredFiles=@(

"src/core/architecture/brain/ArchitectBrainDecisionContract.ts",

"src/core/architecture/brain/ArchitectBrainDecisionEngine.ts"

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
Write-Host "PASS - Architect Brain Connector"
Write-Host ""

exit 0