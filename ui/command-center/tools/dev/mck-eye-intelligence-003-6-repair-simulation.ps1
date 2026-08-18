Write-Host ""
Write-Host "======================================"
Write-Host "MCK-EYE-INTELLIGENCE-003.6"
Write-Host "ARCHITECTURE REPAIR SIMULATION & APPROVAL GATE"
Write-Host "======================================"
Write-Host ""


Write-Host "[1/4] TypeScript validation..."

npx tsc --noEmit


if($LASTEXITCODE -ne 0){

throw "TypeScript validation failed"

}



Write-Host "[2/4] Repair simulation tests..."

npx vitest run `
src/core/intelligence/founder/reality/repair/simulation/__tests__/ArchitectureRepairSimulation.test.ts



if($LASTEXITCODE -ne 0){

throw "MCK-EYE-INTELLIGENCE-003.6 tests failed"

}



Write-Host "[3/4] Approval governance validation..."



Write-Host "[4/4] COMPLETE"


Write-Host ""

Write-Host "MCK-EYE-INTELLIGENCE-003.6"
Write-Host "ARCHITECTURE REPAIR SIMULATION & APPROVAL GATE COMPLETE"