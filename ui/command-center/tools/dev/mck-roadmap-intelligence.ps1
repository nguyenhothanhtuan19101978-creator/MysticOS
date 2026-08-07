param(
    [string]$ResolutionFile =
    "tools/dev/mck-milestone-resolution.json"
)


Write-Host "============================"
Write-Host "MCK DEVELOPMENT ROADMAP INTELLIGENCE v1.0"
Write-Host "============================"


if (-not (Test-Path $ResolutionFile)) {

    Write-Host "[FAIL] Milestone resolution missing"
    exit 1

}


$resolution =
Get-Content $ResolutionFile |
ConvertFrom-Json


$current =
$resolution.resolved.completed


Write-Host ""

Write-Host "[CURRENT]"
Write-Host $current


$roadmap = @{}


$roadmap["MCK-AUTO-020"] = @{
    domain =
    "Autonomous Development Automation"

    purpose =
    "Build self-aware development workflow"

    outcome =
    "System can observe, validate and remember development state"
}


$roadmap["MCK-AUTO-021"] = @{
    domain =
    "Development Autonomy Expansion"

    purpose =
    "Enable autonomous continuation across sessions and machines"

    outcome =
    "Council can resume development without manual context restoration"
}


$nextNumber = 21


$next =
"MCK-AUTO-$nextNumber"


if ($current -match "020") {

    $next =
    "MCK-AUTO-021"

}


$result = @{

    current = @{

        milestone =
        $current

    }


    next = @{

        milestone =
        $next

        domain =
        $roadmap[$next].domain

        purpose =
        $roadmap[$next].purpose

        outcome =
        $roadmap[$next].outcome

    }


    confidence =
    "HIGH"


    timestamp =
    Get-Date -Format "yyyy-MM-ddTHH:mm:ss"

}


$result |
ConvertTo-Json -Depth 8 |
Out-File `
"tools/dev/mck-roadmap-resolution.json" `
-Encoding utf8


Write-Host ""

Write-Host "[NEXT]"
Write-Host $next


Write-Host ""

Write-Host "[DOMAIN]"
Write-Host $roadmap[$next].domain


Write-Host ""

Write-Host "MCK DEVELOPMENT ROADMAP INTELLIGENCE COMPLETE"