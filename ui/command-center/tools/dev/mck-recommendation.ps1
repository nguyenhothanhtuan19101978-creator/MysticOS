param()

Write-Host ""
Write-Host "============================"
Write-Host "MCK RECOMMENDATION ENGINE v1.0"
Write-Host "============================"
Write-Host ""

$ErrorActionPreference = "Stop"

$historyFile = "tools/dev/.mck-memory/automation-history.json"

if (!(Test-Path $historyFile)) {

    Write-Host "[WARNING] No automation memory found"
    Write-Host "[ACTION] Run MCK Memory first"

    exit 0
}

Write-Host "[LOAD] Automation Memory"

$memory = Get-Content $historyFile -Raw | ConvertFrom-Json

$records = $memory.history

$total = $records.Count

if ($total -eq 0) {

    Write-Host "[INFO] No records available"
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
Write-Host "[ANALYSIS]"
Write-Host "Executions : $total"
Write-Host "Success    : $successRate %"


Write-Host ""
Write-Host "[RECOMMENDATION]"


if ($successRate -ge 95) {

    $recommendation = "Automation workflow is highly stable"
    $action = "Continue expansion"

}
elseif ($successRate -ge 80) {

    $recommendation = "Automation is stable with minor risks"
    $action = "Review recent execution patterns"

}
else {

    $recommendation = "Automation requires attention"
    $action = "Run recovery analysis"

}


Write-Host "Health : $recommendation"
Write-Host "Action : $action"


$latest = $records[-1]

Write-Host ""
Write-Host "[LATEST MEMORY]"
Write-Host "Action    : $($latest.action)"
Write-Host "Status    : $($latest.status)"
Write-Host "Commit    : $($latest.commit)"
Write-Host "Timestamp : $($latest.timestamp)"


Write-Host ""
Write-Host "============================"
Write-Host "MCK RECOMMENDATION COMPLETE"
Write-Host "============================"
