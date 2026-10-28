param(
    [string]$MemoryFile = "tools/dev/mck-development-memory.json",
    [string]$CheckpointFile = "tools/dev/mck-checkpoint.json"
)


Write-Host "============================"
Write-Host "MCK DEVELOPMENT CONTEXT RESOLVER v1.0"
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


function Get-MilestoneNumber($value) {

    if ($value -match "MCK-AUTO-(\d+)") {

        return [int]$Matches[1]

    }

    return 0
}


$currentMilestone =
$memory.current.milestone


$currentNumber =
Get-MilestoneNumber $currentMilestone


$checkpointNext =
"UNKNOWN"


$checkpointNumber =
0


if ($checkpoint) {

    $checkpointNext =
    $checkpoint.nextTarget.milestone

    $checkpointNumber =
    Get-MilestoneNumber $checkpointNext

}


Write-Host "[MEMORY]"
Write-Host $currentMilestone


Write-Host ""

Write-Host "[CHECKPOINT]"
Write-Host $checkpointNext


if ($currentNumber -gt $checkpointNumber) {

    $source =
    "MEMORY"

    $next =
    "MCK-AUTO-$($currentNumber + 1)"

}
else {

    $source =
    "CHECKPOINT"

    $next =
    $checkpointNext

}


$result = @{

    milestone =
    "MCK-AUTO-020.9.1"


    currentReality = @{

        source =
        $source

        completed =
        $currentMilestone

    }


    checkpoint = @{

        previous =
        $checkpointNext

    }


    resolvedNext = @{

        milestone =
        $next

    }


    confidence =
    "HIGH"


    timestamp =
    Get-Date -Format "yyyy-MM-ddTHH:mm:ss"

}


$result |
ConvertTo-Json -Depth 8 |
Out-File "tools/dev/mck-context-resolution.json" -Encoding utf8


Write-Host ""

Write-Host "[SOURCE]"
Write-Host $source


Write-Host ""

Write-Host "[NEXT]"
Write-Host $next


Write-Host ""

Write-Host "MCK DEVELOPMENT CONTEXT RESOLVER COMPLETE"