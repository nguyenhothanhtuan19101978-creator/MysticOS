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

$commit = git rev-parse --short HEAD


Write-Host "[INPUT]"

Write-Host "Pipeline : $PipelineState"
Write-Host "Confidence : $Confidence%"


Write-Host ""
Write-Host "[DECISION ANALYSIS]"


if ($PipelineState -eq "ACTIVE" -and $Confidence -ge 80) {

    $decision = "PROPOSE_NEXT_EVOLUTION"

    $priority = "HIGH"

    $approval = "REQUIRED"

}
else {

    $decision = "COLLECT_MORE_EVIDENCE"

    $priority = "MEDIUM"

    $approval = "REQUIRED"

}


Write-Host ""
Write-Host "[DECISION PROPOSAL]"


$result = [PSCustomObject]@{

    id = "MCK-DECISION-" + (Get-Date -Format "yyyyMMddHHmmss")

    system = "MysticOS"

    milestone = "MCK-AUTO-008.3"

    decision = $decision

    priority = $priority

    approval = $approval

    confidence = $Confidence

    status = "GENERATED"

    commit = $commit

    timestamp = $timestamp

}


$result | Format-List


Write-Host ""
Write-Host "[MCK-AUTO-008.3 COMPLETE]"