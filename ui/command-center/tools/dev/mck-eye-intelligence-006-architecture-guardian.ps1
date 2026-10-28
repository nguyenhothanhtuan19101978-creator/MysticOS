Write-Host ""
Write-Host "======================================"
Write-Host " MCK-EYE-INTELLIGENCE-006"
Write-Host " Autonomous Architecture Guardian"
Write-Host "======================================"
Write-Host ""


npx tsc --noEmit


if($LASTEXITCODE -ne 0)
{
    Write-Host "TypeScript FAILED"
    exit 1
}



npx vitest run `
src/core/intelligence/code-vision/tests/AutonomousArchitectureGuardian.test.ts



if($LASTEXITCODE -ne 0)
{
    Write-Host "Guardian Test FAILED"
    exit 1
}



Write-Host ""

Write-Host "MCK-EYE-INTELLIGENCE-006 GREEN"