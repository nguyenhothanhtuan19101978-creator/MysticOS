param(
    [string]$PipelineState = "ACTIVE",
    [int]$Confidence = 100
)

Write-Host ""
Write-Host "============================"
Write-Host "MCK DECISION FLOW ENGINE"
Write-Host "============================"
Write-Host ""


$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"

$branch = git branch --show-current

$commit = git rev-parse --short HEAD


Write-Host "[DECISION INPUT]"
Write-Host ""

Write-Host "Pipeline State : $PipelineState"
Write-Host "Confidence     : $Confidence%"


Write-Host ""
Write-Host "[DECISION PROCESS]"


if (
    $PipelineState -eq "ACTIVE" `
    -and `
    $Confidence -ge 80
) {

    $decision = "PROPOSE_NEXT_EVOLUTION"

    $priority = "HIGH"

    $reason = "Intelligence pipeline confidence threshold satisfied"

}
else {

    $decision = "COLLECT_MORE_EVIDENCE"

    $priority = "MEDIUM"

    $reason = "Additional development evidence required"

}


Write-Host ""
Write-Host "[DECISION RESULT]"
Write-Host ""


$result = [PSCustomObject]@{

    id = "MCK-DEC-" + (Get-Date -Format "yyyyMMddHHmmss")

    system = "MysticOS"

    layer = "Development Intelligence Decision"

    milestone = "MCK-AUTO-008.3"

    decision = $decision

    priority = $priority

    reason = $reason

    confidence = $Confidence

    governance = "REQUIRED"

    status = "GENERATED"

    branch = $branch

    commit = $commit

    timestamp = $timestamp

}


$result | Format-List


Write-Host ""
Write-Host "[MCK-AUTO-008.3 COMPLETE]"