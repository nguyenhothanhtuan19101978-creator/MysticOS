$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "================================="
Write-Host "MCK-BRAIN-EVIDENCE-001-A"
Write-Host "Brain Evidence Collector Contract"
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



$files=@(

"src/core/brain/evidence/contracts/BrainEvidenceContract.ts",

"src/core/brain/evidence/index.ts"

)



foreach($file in $files)
{

 if(!(Test-Path $file))
 {

  Write-Host ""
  Write-Host "FAILED missing:"
  Write-Host $file

  exit 1

 }

}


Write-Host ""
Write-Host "PASS - Brain Evidence Contract"

exit 0