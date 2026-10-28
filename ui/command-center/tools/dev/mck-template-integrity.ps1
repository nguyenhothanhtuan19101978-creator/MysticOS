$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "[MCK-AUTO-012.1] Template Integrity Guardian START"
Write-Host ""

$root = ".\src\core"

$evidence = @{
    timestamp = (Get-Date).ToString()
    milestone = "MCK-AUTO-012.1"
    guardian = "ACTIVE"
    checks = @()
}

function Add-Check($name, $status, $detail) {
    $evidence.checks += @{
        check = $name
        status = $status
        detail = $detail
    }
}

Write-Host "[SCAN] Source templates"

$files = Get-ChildItem $root -Recurse -Include *.ts,*.tsx

foreach ($file in $files) {

    $content = Get-Content $file.FullName -Raw

    if ($content.Length -eq 0) {

        Add-Check `
        "EMPTY_FILE" `
        "FAIL" `
        $file.FullName

        continue
    }

    if ($content -match "\\\\[A-Za-z]") {

        Add-Check `
        "INVALID_ESCAPE" `
        "WARNING" `
        $file.FullName
    }

    $duplicateExport =
        ($content -split "`n" |
        Where-Object {
            $_ -match "export \* from"
        } |
        Group-Object |
        Where-Object {
            $_.Count -gt 1
        })

    if ($duplicateExport) {

        Add-Check `
        "DUPLICATE_EXPORT" `
        "WARNING" `
        $file.FullName
    }
}


Add-Check `
"SCAN_COMPLETE" `
"PASS" `
"$($files.Count) files scanned"


$evidencePath =
".\tools\dev\mck-template-integrity-evidence.json"


$evidence |
ConvertTo-Json -Depth 5 |
Out-File $evidencePath


Write-Host ""
Write-Host "[EVIDENCE] Generated"
Write-Host ""
Write-Host "[MCK-AUTO-012.1] COMPLETE"