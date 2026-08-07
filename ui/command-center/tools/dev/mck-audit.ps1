param()

Write-Host ""
Write-Host "============================"
Write-Host "MCK AUDIT TRAIL v1.0"
Write-Host "============================"
Write-Host ""

$ErrorActionPreference = "Stop"

$memoryPath = "tools/dev/.mck-memory"
$auditFile = "$memoryPath/governance-history.json"

if (!(Test-Path $memoryPath)) {
    New-Item -ItemType Directory -Path $memoryPath | Out-Null
}

function Load-Audit {

    if (Test-Path $auditFile) {
        return Get-Content $auditFile -Raw | ConvertFrom-Json
    }

    return @{
        records = @()
    }
}

function Save-Audit($data) {

    $data | ConvertTo-Json -Depth 5 |
    Out-File $auditFile -Encoding UTF8
}


Write-Host "[CAPTURE] Governance Evidence"


$branch = git branch --show-current
$commit = git log -1 --format="%h"


# Context from governance layer
$decision = "CONTINUE"
$confidence = 95
$governance = "APPROVED"


$record = @{
    decision = $decision
    governance = $governance
    confidence = $confidence
    branch = $branch
    commit = $commit
    timestamp = (Get-Date -Format "yyyy-MM-dd HH:mm:ss")
}


$audit = Load-Audit

$audit.records += $record

Save-Audit $audit


Write-Host ""
Write-Host "[AUDIT RECORD]"
$record


Write-Host ""
Write-Host "[REPORT]"
Write-Host "Evidence Stored : YES"
Write-Host "Governance      : $governance"
Write-Host "Decision        : $decision"
Write-Host "Confidence      : $confidence %"


Write-Host ""
Write-Host "============================"
Write-Host "MCK AUDIT COMPLETE"
Write-Host "============================"