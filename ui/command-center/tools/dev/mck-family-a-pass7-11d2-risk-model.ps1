$Root = Resolve-Path "."
Set-Location $Root


function Replace-Text(
    [string]$File,
    [string]$Old,
    [string]$New
)
{
    $path = Join-Path $Root $File

    $content = Get-Content $path -Raw

    if($content.Contains($Old))
    {
        $content = $content.Replace(
            $Old,
            $New
        )

        Set-Content `
        -Path $path `
        -Value $content `
        -Encoding UTF8

        Write-Host "PATCHED $File" -ForegroundColor Green
    }
    else
    {
        Write-Host "NOT FOUND $File" -ForegroundColor Yellow
    }
}



# ==================================================
# RepairProposal riskScore
# ==================================================

Replace-Text `
"src/core/intelligence/code-vision/repair/RepairProposal.ts" `
"readonly riskScore: number;" `
"readonly riskScore: RepairRiskScore;"


Replace-Text `
"src/core/intelligence/code-vision/repair/RepairProposal.ts" `
"export interface RepairProposal" `
"export interface RepairRiskScore {
    score: number;
    level: ""LOW"" | ""MEDIUM"" | ""HIGH"";
}

export interface RepairProposal"



# ==================================================
# ArchitectureRepairAdvisor
# ==================================================

Replace-Text `
"src/core/intelligence/code-vision/repair/ArchitectureRepairAdvisor.ts" `
"riskScore: score.score" `
"riskScore: {
        score: score.score,
        level: score.level
    }"



# ==================================================
# RepairSimulationEngine
# ==================================================

Replace-Text `
"src/core/intelligence/code-vision/repair/simulation/RepairSimulationEngine.ts" `
"riskScore: simulationRisk" `
"riskScore: {
        score: simulationRisk,
        level: ""LOW""
    }"



Write-Host ""
Write-Host "=================================================="
Write-Host "PASS7.11D-2 COMPLETE"
Write-Host "=================================================="