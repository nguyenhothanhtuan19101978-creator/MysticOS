Write-Host ""
Write-Host "======================================"
Write-Host " MCK-EYE-INTELLIGENCE-003.6"
Write-Host " Architecture Repair Simulation"
Write-Host " Approval Gate"
Write-Host "======================================"
Write-Host ""


$files =
@(
"src/core/intelligence/code-vision/repair/simulation/RepairSimulationEngine.ts",
"src/core/intelligence/code-vision/repair/simulation/RepairSimulationResult.ts",
"src/core/intelligence/code-vision/repair/simulation/RepairImpactAnalyzer.ts",
"src/core/intelligence/code-vision/repair/simulation/ApprovalGate.ts",
"src/core/intelligence/code-vision/repair/simulation/RepairApprovalDecision.ts"
)



foreach($file in $files)
{
 if(Test-Path $file)
 {
   Write-Host "[FOUND] $file"
 }
 else
 {
   Write-Host "[MISSING] $file"
 }
}



Write-Host ""

Write-Host "TypeScript validation..."

npx tsc --noEmit



Write-Host ""

Write-Host "Running Simulation Tests..."

npx vitest run `
src/core/intelligence/code-vision/tests/RepairSimulationEngine.test.ts



Write-Host ""

Write-Host "MCK-EYE-INTELLIGENCE-003.6 COMPLETE"
