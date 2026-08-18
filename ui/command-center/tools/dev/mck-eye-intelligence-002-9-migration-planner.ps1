Write-Host ""
Write-Host "======================================"
Write-Host "MCK-EYE-INTELLIGENCE-002.9"
Write-Host "SAFE AUTO MIGRATION PLANNER"
Write-Host "======================================"



Write-Host ""
Write-Host "[1/3] TypeScript validation..."

npx tsc --noEmit

if($LASTEXITCODE -ne 0){
    throw "TypeScript validation failed"
}



Write-Host ""
Write-Host "[2/3] Migration planner tests..."

npx vitest run `
src/core/intelligence/code-vision/__tests__/JSXSafeMigrationPlanner.test.ts


if($LASTEXITCODE -ne 0){
    throw "MCK-EYE-INTELLIGENCE-002.9 tests failed"
}



Write-Host ""
Write-Host "[3/3] COMPLETE"


Write-Host ""
Write-Host "MCK-EYE-INTELLIGENCE-002.9"
Write-Host "SAFE AUTO MIGRATION PLANNER COMPLETE"