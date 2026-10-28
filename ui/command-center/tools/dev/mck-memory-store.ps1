param(
    [string]$StorePath = "tools/dev/memory/mck-memory-store.json"
)

Write-Host ""
Write-Host "============================"
Write-Host "MCK MEMORY STORE"
Write-Host "============================"
Write-Host ""

$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"

$branch = git branch --show-current
$commit = git rev-parse --short HEAD


if (Test-Path $StorePath) {

    $content = Get-Content $StorePath -Raw

    if ($content.Trim().Length -gt 0) {
        $memory = $content | ConvertFrom-Json
    }
    else {
        $memory = @()
    }

}
else {

    $memory = @()

}


$record = [PSCustomObject]@{

    id = "MCK-MEM-" + (Get-Date -Format "yyyyMMddHHmmss")

    system = "MysticOS"

    layer = "Development Intelligence"

    milestone = "MCK-AUTO-007.2"

    event = "Persistent Memory Store"

    branch = $branch

    commit = $commit

    status = "ACTIVE"

    confidence = 100

    timestamp = $timestamp

}


$memory += $record


$memory |
ConvertTo-Json -Depth 10 |
Set-Content $StorePath


Write-Host "[MEMORY SAVED]"
Write-Host ""

$record | Format-List


Write-Host ""
Write-Host "[STORE STATUS]"

Write-Host "Records : $($memory.Count)"
Write-Host "State   : ACTIVE"


Write-Host ""
Write-Host "[MCK-AUTO-007.2 COMPLETE]"