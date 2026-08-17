<#
MCK-EYE-INTELLIGENCE-001.1
Self-Code Vision Discovery Layer
#>


$Root = Resolve-Path "."

$Src =
Join-Path `
$Root `
"src"



$files =
Get-ChildItem `
$Src `
-Recurse `
-Include *.ts,*.tsx |
Select-Object -ExpandProperty FullName



$report =
@{

    milestone =
    "MCK-EYE-INTELLIGENCE-001.1"


    timestamp =
    (Get-Date).ToString("o")


    scannedFiles =
    $files.Count


    status =
    "DISCOVERY_READY"


    sample =
    $files |
    Select-Object -First 20

}



$dir =
Join-Path `
$Root `
"tools/dev/evidence/MCK-EYE-INTELLIGENCE-001"



New-Item `
-ItemType Directory `
-Force `
-Path $dir | Out-Null



$report |
ConvertTo-Json -Depth 5 |
Out-File `
(Join-Path $dir "code-discovery-report.json") `
-Encoding utf8



Write-Host ""
Write-Host "================================"
Write-Host " MCK-EYE-INTELLIGENCE-001.1"
Write-Host " CODE DISCOVERY COMPLETE"
Write-Host " Files:" $files.Count
Write-Host "================================"