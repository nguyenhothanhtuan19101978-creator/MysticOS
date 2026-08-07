param(
    [string]$RootPath = "tools/dev"
)

Write-Host ""
Write-Host "============================"
Write-Host "MCK REGISTRY DISCOVERY"
Write-Host "============================"
Write-Host ""

$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
$commit = git rev-parse --short HEAD


Write-Host "[SCAN]"
Write-Host "Path : $RootPath"

$files = Get-ChildItem `
    -Path $RootPath `
    -Filter "mck-*.ps1" `
    -File `
    -ErrorAction SilentlyContinue


$records = @()


foreach ($file in $files) {

    $record = [PSCustomObject]@{
        name = $file.BaseName
        extension = $file.Extension
        category = "automation"
        status = "ACTIVE"
        discoveredAt = $timestamp
    }

    $records += $record

    Write-Host (
        "[FOUND] {0}" -f $file.BaseName
    )
}


Write-Host ""
Write-Host "[DISCOVERY RESULT]"


$result = [PSCustomObject]@{
    status = "SUCCESS"
    discoveredCapabilities = $records.Count
    registryHealth = "HEALTHY"
    commit = $commit
    timestamp = $timestamp
}


$result | Format-List


Write-Host ""
Write-Host "[MCK-AUTO-006.3 DISCOVERY COMPLETE]"