param()

Write-Host ""
Write-Host "============================"
Write-Host "MCK DECISION ENGINE v1.0"
Write-Host "============================"
Write-Host ""

$ErrorActionPreference = "Stop"

$historyFile = "tools/dev/.mck-memory/automation-history.json"

if (!(Test-Path $historyFile)) {

    Write-Host "[WARNING] No automation memory found"
    Write-Host "[DECISION] WAIT"

    exit 0
}

Write-Host "[LOAD] Automation Memory"

$memory = Get-Content $historyFile -Raw | ConvertFrom-Json

$records = $memory.history

$total = $records.Count

if ($total -eq 0) {

    Write-Host "[DECISION] WAIT"
    exit 0
}


$passCount = @(
    $records | Where-Object {
        $_.status -eq "PASS"
    }
).Count


$successRate = [math]::Round(
    (($passCount / $total) * 100),
    2
)


Write-Host ""
Write-Host "[EVALUATION]"
Write-Host "Executions : $total"
Write-Host "Success    : $successRate %"


$decision = ""
$confidence = 0
$reason = ""


if ($successRate -ge 95) {

    $decision = "CONTINUE"
    $confidence = 95
    $reason = "Automation pipeline is stable"

}
elseif ($successRate -ge 80) {

    $decision = "MONITOR"
    $confidence = 80
    $reason = "Automation is stable with minor risk"

}
else {

    $decision = "RECOVER"
    $confidence = 60
    $reason = "Automation requires investigation"

}


Write-Host ""
Write-Host "[DECISION]"
Write-Host "Action     : $decision"
Write-Host "Confidence : $confidence %"
Write-Host "Reason     : $reason"


$decisionRecord = @{
    action = $decision
    confidence = $confidence
    reason = $reason
    timestamp = (Get-Date -Format "yyyy-MM-dd HH:mm:ss")
    commit = git log -1 --format="%h"
}


Write-Host ""
Write-Host "[RECORD]"
$decisionRecord


Write-Host ""
Write-Host "============================"
Write-Host "MCK DECISION COMPLETE"
Write-Host "============================"