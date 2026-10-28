$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "================================="
Write-Host "MCK-ARCHITECT-MEMORY-001"
Write-Host "Architecture Decision Memory Guard"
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
 Write-Host "FAILED - Architecture Memory regression"

 exit 1

}


Write-Host ""
Write-Host "PASS - Architecture Decision Memory"

exit 0