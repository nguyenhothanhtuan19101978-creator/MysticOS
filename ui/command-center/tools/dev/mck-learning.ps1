param()

Write-Host ""
Write-Host "============================"
Write-Host "MCK LEARNING ENGINE v1.0"
Write-Host "============================"
Write-Host ""

$ErrorActionPreference = "Stop"

$historyFile = "tools/dev/.mck-memory/automation-history.json"

if (!(Test-Path $historyFile)) {

    Write-Host "[WARNING] No automation memory found"
    Write-Host "Learning cannot start"

    exit 0
}

Write-Host "[LOAD] Automation Memory"

$memory = Get-Content $historyFile -Raw | ConvertFrom-Json

$records = $memory.history

$total = $records.Count

if ($total -eq 0) {

    Write-Host "[INFO] Empty memory"
    exit 0
}

$passCount = @(
    $records | Where-Object {
        $_.status -eq "PASS"
    }
).Count


$failCount = $total - $passCount

$passRate = [math]::Round(
    (($passCount / $total) * 100),
    2
)


Write-Host ""
Write-Host "[ANALYSIS]"
Write-Host "Total Runs : $total"
Write-Host "PASS       : $passCount"
Write-Host "FAIL       : $failCount"
Write-Host "Success    : $passRate %"


Write-Host ""
Write-Host "[LEARNING] Pattern Detection"


if ($passRate -ge 90) {

    Write-Host "[RECOMMENDATION] Automation stable"
    Write-Host "[ACTION] Continue current workflow"

}
elseif ($passRate -ge 70) {

    Write-Host "[RECOMMENDATION] Review failed executions"

}
else {

    Write-Host "[RECOMMENDATION] Recovery analysis required"

}


$latest = $records[-1]

Write-Host ""
Write-Host "[LATEST EVENT]"
Write-Host "Action    : $($latest.action)"
Write-Host "Status    : $($latest.status)"
Write-Host "Commit    : $($latest.commit)"
Write-Host "Timestamp : $($latest.timestamp)"


Write-Host ""
Write-Host "============================"
Write-Host "MCK LEARNING COMPLETE"
Write-Host "============================"