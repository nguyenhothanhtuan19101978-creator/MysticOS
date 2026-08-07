param(
    [string]$Decision = "PROPOSE_NEXT_EVOLUTION",
    [int]$Confidence = 100,
    [int]$EvidenceScore = 100
)


Write-Host ""
Write-Host "============================"
Write-Host "MCK GOVERNANCE GATE"
Write-Host "============================"
Write-Host ""


$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"

$branch = git branch --show-current

$commit = git rev-parse --short HEAD


Write-Host "[GOVERNANCE INPUT]"
Write-Host ""

Write-Host "Decision      : $Decision"
Write-Host "Confidence    : $Confidence%"
Write-Host "Evidence Score: $EvidenceScore"


Write-Host ""
Write-Host "[GOVERNANCE CHECK]"
Write-Host ""


$checks = @{

    Evidence = ($EvidenceScore -ge 80)

    Confidence = ($Confidence -ge 80)

    DecisionPresent = (![string]::IsNullOrWhiteSpace($Decision))

}


foreach ($check in $checks.Keys) {

    if ($checks[$check]) {

        Write-Host "[PASS] $check"

    }
    else {

        Write-Host "[FAIL] $check"

    }

}


$approved = $checks.Values -notcontains $false


if ($approved) {

    $status = "APPROVED"

    $reason = "Governance requirements satisfied"

}
else {

    $status = "REVIEW_REQUIRED"

    $reason = "Governance validation failed"

}


Write-Host ""
Write-Host "[GOVERNANCE RESULT]"
Write-Host ""


$result = [PSCustomObject]@{

    id = "MCK-GOV-" + (Get-Date -Format "yyyyMMddHHmmss")

    system = "MysticOS"

    layer = "Governance Integration"

    milestone = "MCK-AUTO-008.4"

    decision = $Decision

    status = $status

    confidence = $Confidence

    evidenceScore = $EvidenceScore

    reason = $reason

    branch = $branch

    commit = $commit

    timestamp = $timestamp

}


$result | Format-List


Write-Host ""
Write-Host "[MCK-AUTO-008.4 COMPLETE]"