param(
    [string]$MemoryFile = "tools/dev/mck-development-memory.json",
    [string]$CheckpointFile = "tools/dev/mck-checkpoint.json"
)


Write-Host "============================"
Write-Host "MCK DEVELOPMENT SESSION INTELLIGENCE v1.0"
Write-Host "============================"

Write-Host ""


if (-not (Test-Path $MemoryFile)) {

    Write-Host "[FAIL] Memory missing"
    exit 1

}


$memory =
Get-Content $MemoryFile | ConvertFrom-Json


$checkpoint = $null

if (Test-Path $CheckpointFile) {

    $checkpoint =
    Get-Content $CheckpointFile | ConvertFrom-Json

}


$branch =
git branch --show-current


$commit =
git rev-parse HEAD


$status =
git status --porcelain


if ($status) {

    $workspace = "DIRTY"

}
else {

    $workspace = "CLEAN"

}


$next = "MCK-AUTO-021"


if ($checkpoint.nextTarget.milestone) {

    $next =
    $checkpoint.nextTarget.milestone

}


$session = @{

    project =
    $memory.project


    branch =
    $branch


    sessionState =
    if ($workspace -eq "CLEAN") {
        "READY"
    }
    else {
        "CHANGES_PENDING"
    }


    git = @{

        commit =
        $commit.Substring(0,7)

        workspace =
        $workspace

    }


    lastCompleted = @{

        milestone =
        $memory.current.milestone

        commit =
        $memory.current.commit

        message =
        $memory.current.message

    }


    context = @{

        domain =
        $memory.domain


        pattern =
        $memory.pattern.type


        evolution =
        $memory.evolution.classification

    }


    nextRecommendation = @{

        milestone =
        $next

    }


    timestamp =
    Get-Date -Format "yyyy-MM-ddTHH:mm:ss"

}


$session |
ConvertTo-Json -Depth 8 |
Out-File "tools/dev/mck-session-intelligence.json" -Encoding utf8


Write-Host "[SESSION INTELLIGENCE CREATED]"

Write-Host ""

Write-Host "[STATE]"
Write-Host $session.sessionState

Write-Host ""

Write-Host "[LAST]"
Write-Host $session.lastCompleted.milestone

Write-Host ""

Write-Host "[NEXT]"
Write-Host $session.nextRecommendation.milestone

Write-Host ""

Write-Host "MCK DEVELOPMENT SESSION INTELLIGENCE COMPLETE"