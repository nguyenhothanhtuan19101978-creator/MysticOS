Write-Host ""
Write-Host "======================================"
Write-Host " MCK-EYE-INTELLIGENCE-005.1"
Write-Host " AST Source Reality Reader"
Write-Host "======================================"
Write-Host ""


npx tsc --noEmit


npx vitest run `
src/core/intelligence/code-vision/tests/ASTSourceReader.test.ts


Write-Host ""

Write-Host "MCK-EYE-INTELLIGENCE-005.1 COMPLETE"