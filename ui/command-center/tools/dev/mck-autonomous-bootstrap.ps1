param()

Write-Host ""
Write-Host "================================"
Write-Host "MCK AUTONOMOUS SESSION BOOTSTRAP v1.0"
Write-Host "================================"
Write-Host ""


$stateFile =
"tools/dev/mck-development-state.json"


if (!(Test-Path $stateFile)) {

    Write-Host "[ERROR]"
    Write-Host "Development state not found"

    exit 1

}


$state =
Get-Content $stateFile |
ConvertFrom-Json



$branch =
git branch --show-current


$commit =
git rev-parse --short HEAD



Write-Host "[PROJECT]"
Write-Host $state.project

Write-Host ""

Write-Host "[BRANCH]"
Write-Host $branch


Write-Host ""

Write-Host "[CURRENT COMMIT]"
Write-Host $commit


Write-Host ""

Write-Host "[LAST COMPLETED]"
Write-Host $state.current.milestone


Write-Host ""

Write-Host "[STATUS]"
Write-Host $state.current.status


Write-Host ""

Write-Host "[NEXT TARGET]"
Write-Host $state.next.milestone


Write-Host ""

Write-Host "[DOMAIN]"
Write-Host $state.next.domain


Write-Host ""

Write-Host "[PURPOSE]"
Write-Host $state.next.purpose


Write-Host ""

Write-Host "[CONFIDENCE]"
Write-Host $state.intelligence.confidence


Write-Host ""

if ($commit.StartsWith($state.current.commit)) {

    Write-Host "[SYNC]"
    Write-Host "Repository matches development memory"

}
else {

    Write-Host "[WARNING]"
    Write-Host "Repository and memory differ"

}


Write-Host ""

Write-Host "================================"
Write-Host "COUNCIL CONTEXT RESTORED"
Write-Host "READY TO CONTINUE DEVELOPMENT"
Write-Host "================================"