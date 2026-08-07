param()

Write-Host ""
Write-Host "============================"
Write-Host "MCK GOVERNANCE GATE v1.0"
Write-Host "============================"
Write-Host ""

$ErrorActionPreference = "Stop"

Write-Host "[LOAD] Decision Context"

$branch = git branch --show-current
$changes = git status --porcelain


# Simulated decision input from previous layer
$decision = "CONTINUE"
$confidence = 95


Write-Host ""
Write-Host "[DECISION]"
Write-Host "Action     : $decision"
Write-Host "Confidence : $confidence %"


Write-Host ""
Write-Host "[POLICY CHECK]"


$approved = $true
$reason = ""


if ($branch -ne "mui-002-unified-core") {

    $approved = $false
    $reason = "Unsafe branch"

}
elseif ($changes) {

    $approved = $false
    $reason = "Workspace contains changes"

}
elseif ($confidence -lt 90) {

    $approved = $false
    $reason = "Confidence below threshold"

}
else {

    $reason = "All governance rules passed"

}


Write-Host ""
Write-Host "[GOVERNANCE RESULT]"


if ($approved) {

    $status = "APPROVED"

    Write-Host "Status : APPROVED"
    Write-Host "Reason : $reason"

}
else {

    $status = "BLOCKED"

    Write-Host "Status : BLOCKED"
    Write-Host "Reason : $reason"

}


$record = @{
    decision = $decision
    confidence = $confidence
    governance = $status
    branch = $branch
    timestamp = (Get-Date -Format "yyyy-MM-dd HH:mm:ss")
}


Write-Host ""
Write-Host "[GOVERNANCE RECORD]"
$record


Write-Host ""
Write-Host "============================"
Write-Host "MCK GOVERNANCE COMPLETE"
Write-Host "============================"