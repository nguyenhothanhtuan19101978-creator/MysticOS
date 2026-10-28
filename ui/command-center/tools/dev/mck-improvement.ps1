param()

Write-Host ""
Write-Host "============================"
Write-Host "MCK SELF IMPROVEMENT ENGINE v1.0"
Write-Host "============================"
Write-Host ""

$ErrorActionPreference = "Stop"

$auditFile = "tools/dev/.mck-memory/governance-history.json"

if (!(Test-Path $auditFile)) {

    Write-Host "[WARNING] No governance evidence found"
    Write-Host "[STATUS] WAITING"

    exit 0
}


Write-Host "[LOAD] Evidence History"

$audit = Get-Content $auditFile -Raw | ConvertFrom-Json

$records = $audit.records

$total = $records.Count

if ($total -eq 0) {

    Write-Host "[INFO] No evidence records"
    exit 0
}


$approved = @(
    $records | Where-Object {
        $_.governance -eq "APPROVED"
    }
).Count


$approvalRate = [math]::Round(
    (($approved / $total) * 100),
    2
)


$confidence = @(
    $records | Measure-Object -Property confidence -Average
).Average


$confidence = [math]::Round($confidence,2)


$evidenceScore = 0

if ($approvalRate -ge 90) {
    $evidenceScore += 50
}

if ($confidence -ge 90) {
    $evidenceScore += 50
}


Write-Host ""
Write-Host "[ANALYSIS]"
Write-Host "Records       : $total"
Write-Host "Approval Rate : $approvalRate %"
Write-Host "Confidence    : $confidence %"
Write-Host "Evidence Score: $evidenceScore"


if ($evidenceScore -ge 90) {

    $status = "OPTIMAL"
    $action = "Expand automation capability"

}
elseif ($evidenceScore -ge 70) {

    $status = "STABLE"
    $action = "Continue monitoring"

}
else {

    $status = "NEEDS_IMPROVEMENT"
    $action = "Review workflow and recovery path"

}


Write-Host ""
Write-Host "[IMPROVEMENT RESULT]"
Write-Host "Status : $status"
Write-Host "Action : $action"


$improvementRecord = @{
    status = $status
    action = $action
    evidenceScore = $evidenceScore
    timestamp = (Get-Date -Format "yyyy-MM-dd HH:mm:ss")
    commit = git log -1 --format="%h"
}


Write-Host ""
Write-Host "[SELF IMPROVEMENT RECORD]"
$improvementRecord


Write-Host ""
Write-Host "============================"
Write-Host "MCK IMPROVEMENT COMPLETE"
Write-Host "============================"