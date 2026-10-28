$Root = (Get-Location).Path

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "MCK-FAMILY-A-PASS5-A2 — TYPE IMPORT AUDIT" -ForegroundColor Cyan
Write-Host "Root: $Root" -ForegroundColor DarkGray
Write-Host "==================================================" -ForegroundColor Cyan

$files = Get-ChildItem `
    -Path (Join-Path $Root "src") `
    -Recurse `
    -Include *.ts,*.tsx `
    -File

$hits = [System.Collections.Generic.List[object]]::new()

foreach ($file in $files) {
    $lines = Get-Content -LiteralPath $file.FullName

    for ($i = 0; $i -lt $lines.Count; $i++) {
        $line = $lines[$i]

        if ($line -match '^\s*import\s+\{([^}]+)\}\s+from\s+["'']') {
            $imports = $Matches[1]

            $names = $imports -split ',' |
                ForEach-Object { $_.Trim() } |
                Where-Object { $_ -ne "" }

            foreach ($name in $names) {
                $clean = $name
                $clean = $clean -replace '^\s*type\s+', ''
                $clean = $clean -replace '\s+as\s+\w+\s*$', ''

                if (
                    $clean -match '(Type|Contract|Record|Node|Graph|Context|Result|Request|Response|Observation|Pattern|Simulation|Proposal|Report|State|Signal|Evidence|Plan|Decision|Policy|Runtime|Analysis|Relationship|Dataflow|Dependency|Health|Finding|Issue|Metrics|Placement|Recommendation|Action|Gateway|Model)$'
                ) {
                    $hits.Add([PSCustomObject]@{
                        File   = $file.FullName
                        Line   = $i + 1
                        Import = $clean
                        Text   = $line.Trim()
                    })
                }
            }
        }
    }
}

if ($hits.Count -gt 0) {
    $hits |
        Sort-Object File, Line |
        Format-Table -AutoSize
}
else {
    Write-Host "No candidate type imports found." -ForegroundColor Green
}

Write-Host ""
Write-Host "Potential type imports: $($hits.Count)" -ForegroundColor Yellow
Write-Host ""
Write-Host "NO FILES WERE MODIFIED." -ForegroundColor Green
