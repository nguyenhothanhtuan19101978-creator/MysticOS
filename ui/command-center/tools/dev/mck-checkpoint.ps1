param(
    [string]$Milestone = "UNKNOWN",
    [string]$Name = "UNKNOWN",
    [string]$Next = "UNKNOWN"
)

Write-Host "============================"
Write-Host "MCK DEVELOPMENT CHECKPOINT INTELLIGENCE v1.0"
Write-Host "============================"

Write-Host ""

$commit = git rev-parse HEAD
$branch = git branch --show-current
$timestamp = Get-Date -Format "yyyy-MM-ddTHH:mm:ss"


if (-not $commit) {

    Write-Host "[FAIL] Cannot resolve HEAD"
    exit 1

}


$checkpoint = @{
    project = "MysticOS"

    branch = $branch

    lastCompleted = @{
        milestone = $Milestone
        name = $Name
        commit = $commit
    }

    currentState = @{
        status = "COMPLETE"
        health = "GREEN"
    }

    nextTarget = @{
        milestone = $Next
    }

    timestamp = $timestamp
}


$json = $checkpoint | ConvertTo-Json -Depth 5


$output = "tools/dev/mck-checkpoint.json"


$json | Out-File $output -Encoding utf8


Write-Host "[CHECKPOINT]"
Write-Host $output

Write-Host ""

Write-Host "[STATE]"
Write-Host "Milestone:"
Write-Host $Milestone

Write-Host "Commit:"
Write-Host $commit

Write-Host ""

Write-Host "[NEXT]"
Write-Host $Next

Write-Host ""

Write-Host "[PASS] Development Checkpoint Created"

Write-Host ""
Write-Host "MCK CHECKPOINT COMPLETE"