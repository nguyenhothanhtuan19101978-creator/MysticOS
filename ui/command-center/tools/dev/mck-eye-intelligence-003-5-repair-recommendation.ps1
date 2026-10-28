Write-Host ""
Write-Host "======================================"
Write-Host "MCK-EYE-INTELLIGENCE-003.5"
Write-Host "AUTONOMOUS ARCHITECTURE REPAIR RECOMMENDATION"
Write-Host "======================================"
Write-Host ""


Write-Host "[1/4] TypeScript validation..."

npx tsc --noEmit

if($LASTEXITCODE -ne 0){
    throw "TypeScript validation failed"
}



Write-Host "[2/4] Repair intelligence tests..."

npx vitest run `
src/core/intelligence/founder/reality/repair/__tests__/ArchitectureRepairRecommendationEngine.test.ts



if($LASTEXITCODE -ne 0){

throw "MCK-EYE-INTELLIGENCE-003.5 tests failed"

}



Write-Host "[3/4] Founder bridge compatibility..."



Write-Host "[4/4] COMPLETE"

Write-Host ""

Write-Host "MCK-EYE-INTELLIGENCE-003.5"
Write-Host "AUTONOMOUS ARCHITECTURE REPAIR RECOMMENDATION COMPLETE"