param(
    [string]$Memory =
    "tools/dev/mck-development-memory.json",

    [string]$Milestone =
    "tools/dev/mck-milestone-resolution.json",

    [string]$Roadmap =
    "tools/dev/mck-roadmap-resolution.json"
)


Write-Host "============================"
Write-Host "MCK DEVELOPMENT STATE AGGREGATOR v1.0"
Write-Host "============================"


$commit =
git rev-parse HEAD


$message =
git log -1 --pretty=%s


$branch =
git branch --show-current


$memoryData =
Get-Content $Memory |
ConvertFrom-Json


$milestoneData =
Get-Content $Milestone |
ConvertFrom-Json


$roadmapData =
Get-Content $Roadmap |
ConvertFrom-Json


$currentMilestone =
$milestoneData.resolved.completed


if ($currentMilestone -eq $null) {

    $currentMilestone =
    $memoryData.current.milestone

}


$nextMilestone =
$roadmapData.next.milestone


$state = @{

    project =
    "MysticOS"


    branch =
    $branch


    current = @{

        commit =
        $commit.Substring(0,7)

        message =
        $message

        milestone =
        $currentMilestone

        status =
        "COMPLETE"

    }


    previous = @{

        milestone =
        $memoryData.current.milestone

    }


    next = @{

        milestone =
        $nextMilestone

        domain =
        $roadmapData.next.domain

        purpose =
        $roadmapData.next.purpose

        outcome =
        $roadmapData.next.outcome

    }


    intelligence = @{

        confidence =
        "HIGH"

        source =
        "AGGREGATED"

    }


    generated =
    Get-Date -Format "yyyy-MM-ddTHH:mm:ss"

}


$state |
ConvertTo-Json -Depth 10 |
Out-File `
"tools/dev/mck-development-state.json" `
-Encoding utf8


Write-Host ""

Write-Host "[CURRENT]"
Write-Host $currentMilestone


Write-Host ""

Write-Host "[NEXT]"
Write-Host $nextMilestone


Write-Host ""

Write-Host "[CONFIDENCE]"
Write-Host "HIGH"


Write-Host ""

Write-Host "MCK DEVELOPMENT STATE AGGREGATOR COMPLETE"