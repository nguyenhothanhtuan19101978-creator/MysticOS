Write-Host "============================"
Write-Host "MCK DEVELOPMENT INTELLIGENCE DASHBOARD v1.0"
Write-Host "============================"

Write-Host ""

$checkpointFile = "tools/dev/mck-checkpoint.json"

if (-not (Test-Path $checkpointFile)) {

    Write-Host "[FAIL] Missing checkpoint"
    exit 1

}


$data = Get-Content $checkpointFile | ConvertFrom-Json


Write-Host "[PROJECT]"
Write-Host $data.project

Write-Host ""

Write-Host "[BRANCH]"
Write-Host $data.branch

Write-Host ""

Write-Host "[CURRENT MILESTONE]"
Write-Host $data.lastCompleted.milestone

Write-Host ""

Write-Host "[STATUS]"
Write-Host $data.currentState.status

Write-Host ""

Write-Host "[HEALTH]"
Write-Host $data.currentState.health

Write-Host ""

Write-Host "[COMPLETED]"

Write-Host "019.1 Commit Pattern Analyzer"
Write-Host "019.2 Change Risk Scoring"
Write-Host "019.3 Development Evidence"
Write-Host "019.4 Checkpoint Intelligence"
Write-Host "019.5 Session Resume"

Write-Host ""

$commit = git rev-parse HEAD

Write-Host "[LAST COMMIT]"
Write-Host $commit.Substring(0,7)

Write-Host ""

Write-Host "[NEXT TARGET]"
Write-Host "MCK-AUTO-020"

Write-Host ""

Write-Host "DEVELOPMENT INTELLIGENCE READY"

Write-Host ""

Write-Host "MCK DEVELOPMENT DASHBOARD COMPLETE"