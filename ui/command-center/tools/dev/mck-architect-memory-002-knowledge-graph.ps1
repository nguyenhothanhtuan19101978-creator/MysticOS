$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "================================="
Write-Host "MCK-ARCHITECT-MEMORY-002"
Write-Host "Architecture Knowledge Graph"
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
 Write-Host "FAILED - Architecture Knowledge Graph regression"

 exit 1

}



Write-Host ""
Write-Host "PASS - Architecture Knowledge Graph"

exit 0