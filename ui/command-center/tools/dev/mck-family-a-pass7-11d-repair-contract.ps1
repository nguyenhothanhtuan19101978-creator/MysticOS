$Root = Resolve-Path "."
Set-Location $Root

function Replace-Text(
    [string]$File,
    [string]$Old,
    [string]$New
)
{
    $p = Join-Path $Root $File

    $content = Get-Content $p -Raw

    if($content.Contains($Old))
    {
        $content =
            $content.Replace(
                $Old,
                $New
            )

        Set-Content `
        -Path $p `
        -Value $content `
        -Encoding UTF8

        Write-Host "PATCHED $File" -ForegroundColor Green
    }
    else
    {
        Write-Host "SKIP $File" -ForegroundColor Yellow
    }
}


# ==================================================
# RepairProposal contract
# ==================================================

Replace-Text `
"src/core/intelligence/code-vision/repair/RepairProposal.ts" `
"import { RepairStrategy } from ""./RepairStrategy"";" `
"import { RepairStrategy } from ""./RepairStrategy"";`nimport type { RepairStrategyType } from ""./RepairStrategy"";"


Replace-Text `
"src/core/intelligence/code-vision/repair/RepairProposal.ts" `
"strategy: RepairStrategy," `
"strategy: RepairStrategyType,"


Replace-Text `
"src/core/intelligence/code-vision/repair/RepairProposal.ts" `
"score: number;" `
"score: number;`n    level: ""LOW"" | ""MEDIUM"" | ""HIGH"";"


# ==================================================
# ArchitectureRepairAdvisor
# ==================================================

Replace-Text `
"src/core/intelligence/code-vision/repair/ArchitectureRepairAdvisor.ts" `
"score: { score, level }" `
"score: score.score"


Write-Host ""
Write-Host "==================================================" 
Write-Host "PASS7.11D-1 COMPLETE"
Write-Host "=================================================="