# =====================================================
# MCK-ARCHITECT-AUTO-002-B
#
# Automation Plan Generator Guard
# =====================================================


$ErrorActionPreference="Stop"



Write-Host ""
Write-Host "================================="
Write-Host "MCK-ARCHITECT-AUTO-002-B"
Write-Host "Automation Plan Generator"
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

"src/core/architecture/automation/ArchitectAutomationPlanContract.ts",

"src/core/architecture/automation/ArchitectAutomationPlanGenerator.ts"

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
Write-Host "PASS - Automation Plan Generator"
Write-Host ""

exit 0