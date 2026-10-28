Write-Host ""
Write-Host "======================================"
Write-Host " MCK-EYE-INTELLIGENCE-005.3"
Write-Host " Architecture Drift Detection"
Write-Host "======================================"


npx tsc --noEmit


npx vitest run `
src/core/intelligence/code-vision/tests/ArchitectureDriftDetector.test.ts


Write-Host ""

Write-Host "MCK-EYE-INTELLIGENCE-005.3 COMPLETE"