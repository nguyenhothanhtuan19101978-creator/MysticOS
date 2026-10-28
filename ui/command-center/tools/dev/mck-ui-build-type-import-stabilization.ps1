$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "=== MCK-UI-BUILD-TYPE-IMPORT-STABILIZATION ===" -ForegroundColor Cyan

foreach ($file in @(
"src/core/operation/reality/engine/OperationalAnomalyEngine.ts",
"src/core/operation/reality/engine/OperationalDecisionEvidenceEngine.ts",
"src/core/operation/reality/engine/OperationalForecastEngine.ts",
"src/core/operation/reality/engine/OperationalRealityStateEngine.ts",
"src/core/operation/reality/import/engine/ExcelAssignmentParser.ts",
"src/core/operation/reality/learning/adaptive/engine/OperationalAdaptiveIntelligenceEngine.ts",
"src/core/operation/reality/learning/governance/engine/OperationalAdaptiveProposalGovernanceDecisionEngine.ts",
"src/core/operation/reality/learning/knowledge/engine/OperationalKnowledgeEvolutionEngine.ts",
"src/core/operation/reality/learning/memory/engine/OperationalLearningMemoryEngine.ts",
"src/core/operation/reality/learning/proposal/engine/OperationalAdaptiveProposalIntelligenceEngine.ts",
"src/core/operation/reality/memory/engine/OperationalMemoryConsolidationEngine.ts",
"src/core/operation/reality/optimization/governance/engine/OperationalGovernanceDecisionEngine.ts",
"src/core/operation/reality/optimization/pattern/engine/OperationalPatternDiscoveryEngine.ts",
"src/core/operation/reality/optimization/recommendation/engine/OperationalRecommendationEngine.ts",
"src/core/operation/reality/optimization/scenario/engine/OperationalOptimizationScenarioEngine.ts",
"src/core/operation/reality/timeline/engine/OperationalScheduleTimelineEngine.ts"
)) {

    if (-not (Test-Path $file)) {
        throw "Missing file: $file"
    }

    $content = Get-Content $file -Raw

    $content = [regex]::Replace(
        $content,
        '(?m)^import \{',
        'import type {',
        1
    )

    Set-Content -Path $file -Value $content -Encoding UTF8

    Write-Host "FIXED $file"
}

Write-Host ""
Write-Host "[1/2] TypeScript + Vite build..."

npm run build

if ($LASTEXITCODE -ne 0) {
    throw "Build FAILED"
}

Write-Host ""
Write-Host "[2/2] MCK-UI-BUILD-TYPE-IMPORT-STABILIZATION PASS" -ForegroundColor Green
