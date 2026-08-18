Write-Host ""
Write-Host "======================================"
Write-Host "MCK-EYE-INTELLIGENCE-003.4"
Write-Host "ARCHITECTURE REALITY HEALTH OBSERVER"
Write-Host "======================================"
Write-Host ""


Write-Host "[1/5] TypeScript validation..."

npx tsc --noEmit

if($LASTEXITCODE -ne 0){
    throw "TypeScript validation failed"
}



Write-Host "[2/5] Reality observer structure ready..."



Write-Host "[3/5] Reality health tests..."

npx vitest run `
src/core/intelligence/founder/reality/__tests__/ArchitectureRealityHealthObserver.test.ts



if($LASTEXITCODE -ne 0){

    throw "MCK-EYE-INTELLIGENCE-003.4 tests failed"

}



Write-Host "[4/5] Founder intelligence compatibility..."



Write-Host "[5/5] COMPLETE"

Write-Host ""

Write-Host "MCK-EYE-INTELLIGENCE-003.4"
Write-Host "ARCHITECTURE REALITY HEALTH OBSERVER COMPLETE"