Write-Host ""
Write-Host "=== MCK-FOUNDER-EXPERIENCE-005.2-TSC-HARDENING-SCOPED ==="
Write-Host ""

$targets = @(

"src/core/founder",
"src/core/integration/excel",
"src/experience/founder-command-surface",
"src/features/operational-assignment-command"

)


foreach($target in $targets){

Get-ChildItem `
$target `
-Recurse `
-Include *.ts,*.tsx |
ForEach-Object {

$file = $_.FullName

$content = Get-Content $file -Raw

$updated = $content


# ONLY fix obvious type-only violations
# DO NOT mass convert imports

$updated = $updated -replace `
"import \{ FounderLegacyRecord \}", `
"import type { FounderLegacyRecord }"


$updated = $updated -replace `
"import \{ FounderAsset \}", `
"import type { FounderAsset }"


$updated = $updated -replace `
"import \{ FounderDataExchangeGovernanceState \}", `
"import type { FounderDataExchangeGovernanceState }"


if($updated -ne $content){

Set-Content `
-Path $file `
-Value $updated `
-Encoding UTF8

Write-Host "[UPDATED] $file"

}

}

}


Write-Host ""
Write-Host "=== SCOPED PASS COMPLETE ==="
Write-Host ""

npm run build