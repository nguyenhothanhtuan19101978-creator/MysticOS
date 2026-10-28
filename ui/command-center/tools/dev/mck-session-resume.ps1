Write-Host "============================"
Write-Host "MCK SESSION RESUME INTELLIGENCE v1.0"
Write-Host "============================"

Write-Host ""

$checkpointFile = "tools/dev/mck-checkpoint.json"

if (-not (Test-Path $checkpointFile)) {

    Write-Host "[FAIL] Checkpoint not found"
    exit 1

}


$checkpoint = Get-Content $checkpointFile | ConvertFrom-Json


Write-Host "[PROJECT]"
Write-Host $checkpoint.project

Write-Host ""

Write-Host "[BRANCH]"
Write-Host $checkpoint.branch


Write-Host ""

Write-Host "[LAST COMPLETED]"

Write-Host $checkpoint.lastCompleted.milestone
Write-Host $checkpoint.lastCompleted.name


Write-Host ""

Write-Host "[COMMIT]"
Write-Host $checkpoint.lastCompleted.commit.Substring(0,7)


Write-Host ""

Write-Host "[STATE]"
Write-Host $checkpoint.currentState.status

Write-Host ""

Write-Host "[HEALTH]"
Write-Host $checkpoint.currentState.health


Write-Host ""

Write-Host "[NEXT TARGET]"
Write-Host $checkpoint.nextTarget.milestone


Write-Host ""

$current = git rev-parse HEAD

$remote = git rev-parse "origin/$($checkpoint.branch)"


Write-Host "[GIT STATE]"

if ($current -eq $remote) {

    Write-Host "SYNCHRONIZED"

}
else {

    Write-Host "DIVERGED"

}


Write-Host ""

Write-Host "READY TO CONTINUE"

Write-Host ""
Write-Host "MCK SESSION RESUME COMPLETE"