param(
    [ValidateSet("record","read")]
    [string]$Mode = "record",

    [string]$Action = "automation-run",
    [string]$Status = "PASS"
)

Write-Host ""
Write-Host "============================"
Write-Host "MCK MEMORY LAYER v1.0"
Write-Host "============================"
Write-Host ""

$ErrorActionPreference = "Stop"

$memoryPath = "tools/dev/.mck-memory"
$historyFile = "$memoryPath/automation-history.json"

if (!(Test-Path $memoryPath)) {
    New-Item -ItemType Directory -Path $memoryPath | Out-Null
}

function Get-Memory {

    if (Test-Path $historyFile) {
        return Get-Content $historyFile -Raw | ConvertFrom-Json
    }

    return @{
        history = @()
    }
}

function Save-Memory($data) {

    $data | ConvertTo-Json -Depth 5 | Out-File $historyFile -Encoding UTF8
}


if ($Mode -eq "record") {

    Write-Host "[MEMORY] Recording Automation Event"

    $memory = Get-Memory

    $commit = git log -1 --format="%h"

    $entry = @{
        action = $Action
        status = $Status
        commit = $commit
        branch = git branch --show-current
        timestamp = (Get-Date -Format "yyyy-MM-dd HH:mm:ss")
    }

    $memory.history += $entry

    Save-Memory $memory

    Write-Host "[PASS] Memory Stored"

    Write-Host ""
    Write-Host "[RECORD]"
    $entry
}


if ($Mode -eq "read") {

    Write-Host "[MEMORY] Reading Automation History"

    $memory = Get-Memory

    if ($memory.history.Count -eq 0) {
        Write-Host "No automation history"
    }
    else {
        $memory.history
    }
}


Write-Host ""
Write-Host "============================"
Write-Host "MCK MEMORY COMPLETE"
Write-Host "============================"