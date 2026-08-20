# =====================================================
# MCK-EYE-EVIDENCE-001-A
#
# Mystic Eye Evidence Contract Guard
# =====================================================


$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "================================="
Write-Host "MCK-EYE-EVIDENCE-001-A"
Write-Host "Mystic Eye Evidence Contract"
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

"src/core/intelligence/eye/evidence/MysticEyeEvidenceContract.ts",

"src/core/intelligence/eye/evidence/index.ts"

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
Write-Host "PASS - Mystic Eye Evidence Contract"
Write-Host ""

exit 0