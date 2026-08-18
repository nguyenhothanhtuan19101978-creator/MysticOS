Write-Host "
======================================
MCK-EYE-INTELLIGENCE-002.7
AUTONOMOUS REFACTORING INTELLIGENCE
======================================
"


Write-Host "[1/3] TypeScript validation..."

npx tsc --noEmit


if($LASTEXITCODE -ne 0)
{
    throw "TypeScript validation failed"
}



Write-Host "[2/3] Refactoring intelligence tests..."

npx vitest run `
src/core/intelligence/code-vision/__tests__/JSXAutonomousRefactoringAnalyzer.test.ts



if($LASTEXITCODE -ne 0)
{
    throw "MCK-EYE-INTELLIGENCE-002.7 tests failed"
}



Write-Host "[3/3] COMPLETE"


Write-Host "
MCK-EYE-INTELLIGENCE-002.7
AUTONOMOUS REFACTORING INTELLIGENCE COMPLETE
"