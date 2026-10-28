param()

Write-Host ""
Write-Host "============================"
Write-Host "MCK EVIDENCE INTELLIGENCE v1.0"
Write-Host "============================"
Write-Host ""

$ErrorActionPreference = "Stop"

$auditFile = "tools/dev/.mck-memory/governance-history.json"

if (!(Test-Path $auditFile)) {

    Write-Host "[WARNING] No audit evidence found"
    Write-Host "[STATUS] WAITING"

    exit 0
}

Write-Host "[LOAD] Governance Evidence"

$audit = Get-Content $auditFile -Raw | ConvertFrom-Json

$records = $audit.records

$total = $records.Count

if ($total -eq 0) {

    Write-Host "[INFO] Empty evidence history"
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


$confidenceScore = @(
    $records | Measure-Object -Property confidence -Average
).Average


$confidenceScore = [math]::Round(
    $confidenceScore,
    2
)


Write-Host ""
Write-Host "[ANALYSIS]"
Write-Host "Records        : $total"
Write-Host "Approval Rate  : $approvalRate %"
Write-Host "Confidence     : $confidenceScore %"


$evidenceScore = 0


if ($approvalRate -ge 90) {
    $evidenceScore += 50
}

if ($confidenceScore -ge 90) {
    $evidenceScore += 50
}


if ($evidenceScore -ge 90) {

    $quality = "HIGH"

}
elseif ($evidenceScore -ge 70) {

    $quality = "MEDIUM"

}
else {

    $quality = "LOW"

}


Write-Host ""
Write-Host "[EVIDENCE RESULT]"
Write-Host "Score  : $evidenceScore"
Write-Host "Quality: $quality"


$latest = $records[-1]

Write-Host ""
Write-Host "[LATEST EVIDENCE]"
Write-Host "Decision    : $($latest.decision)"
Write-Host "Governance  : $($latest.governance)"
Write-Host "Commit      : $($latest.commit)"
Write-Host "Timestamp   : $($latest.timestamp)"


Write-Host ""
Write-Host "============================"
Write-Host "MCK EVIDENCE COMPLETE"
Write-Host "============================"