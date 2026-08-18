Write-Host ""
Write-Host "======================================"
Write-Host "MCK-EYE-INTELLIGENCE-003.0"
Write-Host "AUTONOMOUS MIGRATION GOVERNANCE"
Write-Host "======================================"


Write-Host ""
Write-Host "[1/3] TypeScript validation..."

npx tsc --noEmit

if($LASTEXITCODE -ne 0){
    throw "TypeScript validation failed"
}



Write-Host ""
Write-Host "[2/3] Governance tests..."


npx vitest run `
src/core/intelligence/code-vision/__tests__/JSXMigrationGovernance.test.ts



if($LASTEXITCODE -ne 0){
    throw "MCK-EYE-INTELLIGENCE-003.0 tests failed"
}



Write-Host ""
Write-Host "[3/3] COMPLETE"


Write-Host ""
Write-Host "MCK-EYE-INTELLIGENCE-003.0"
Write-Host "AUTONOMOUS MIGRATION GOVERNANCE COMPLETE"