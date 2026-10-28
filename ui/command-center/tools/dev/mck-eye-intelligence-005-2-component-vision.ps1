Write-Host ""
Write-Host "======================================"
Write-Host " MCK-EYE-INTELLIGENCE-005.2"
Write-Host " Component Relationship Vision"
Write-Host "======================================"


npx tsc --noEmit


npx vitest run `
src/core/intelligence/code-vision/tests/ComponentRelationshipScanner.test.ts


Write-Host ""

Write-Host "MCK-EYE-INTELLIGENCE-005.2 COMPLETE"