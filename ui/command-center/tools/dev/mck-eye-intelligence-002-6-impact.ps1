Write-Host "
======================================
MCK-EYE-INTELLIGENCE-002.6
SEMANTIC CHANGE IMPACT PREDICTION
======================================
"


Write-Host "[1/3] TypeScript validation..."

npx tsc --noEmit


if($LASTEXITCODE -ne 0)
{
    throw "TypeScript failed"
}



Write-Host "[2/3] Impact tests..."


npx vitest run `
src/core/intelligence/code-vision/__tests__/JSXSemanticImpactAnalyzer.test.ts



if($LASTEXITCODE -ne 0)
{
    throw "MCK-EYE-INTELLIGENCE-002.6 tests failed."
}



Write-Host "[3/3] COMPLETE"


Write-Host "
MCK-EYE-INTELLIGENCE-002.6
SEMANTIC IMPACT PREDICTION COMPLETE
"