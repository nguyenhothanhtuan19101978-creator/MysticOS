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

$commit = git rev-parse --short HEAD


Write-Host "[GOVERNANCE INPUT]"

Write-Host "Decision      : $Decision"
Write-Host "Confidence    : $Confidence%"
Write-Host "Evidence      : $EvidenceScore"


Write-Host ""
Write-Host "[GOVERNANCE ANALYSIS]"


if (
    $Confidence -ge 80 `
    -and `
    $EvidenceScore -ge 80
) {

    $status = "APPROVED"

    $reason = "Evidence and confidence threshold satisfied"

}
else {

    $status = "REVIEW_REQUIRED"

    $reason = "Additional validation required"

}



Write-Host ""
Write-Host "[GOVERNANCE RESULT]"


$result = [PSCustomObject]@{

    id = "MCK-GOV-" + (Get-Date -Format "yyyyMMddHHmmss")

    system = "MysticOS"

    milestone = "MCK-AUTO-008.4"

    decision = $Decision

    governanceStatus = $status

    confidence = $Confidence

    evidenceScore = $EvidenceScore

    reason = $reason

    commit = $commit

    timestamp = $timestamp

}


$result | Format-List


Write-Host ""
Write-Host "[MCK-AUTO-008.4 COMPLETE]"