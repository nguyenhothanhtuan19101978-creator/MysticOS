param(
    [Parameter(Mandatory=$true)]
    [ValidateSet(
        "PULL",
        "PUSH",
        "RESET",
        "CHERRY_PICK"
    )]
    [string]$Action
)

Write-Host "============================"
Write-Host "MCK SYNC GOVERNANCE GATE v1.0"
Write-Host "============================"

Write-Host ""

$currentBranch = git branch --show-current

Write-Host "[CURRENT BRANCH]"
Write-Host $currentBranch

Write-Host ""

Write-Host "[REQUESTED ACTION]"
Write-Host $Action

Write-Host ""

switch ($Action) {

    "PULL" {

        Write-Host "[RISK LEVEL]"
        Write-Host "LOW"

    }

    "PUSH" {

        Write-Host "[RISK LEVEL]"
        Write-Host "MEDIUM"

    }

    "RESET" {

        Write-Host "[RISK LEVEL]"
        Write-Host "HIGH"

    }

    "CHERRY_PICK" {

        Write-Host "[RISK LEVEL]"
        Write-Host "HIGH"

    }
}

Write-Host ""

$approval = Read-Host "Approve action? (YES/NO)"

if ($approval -ne "YES") {

    Write-Host ""
    Write-Host "[BLOCKED]"
    Write-Host "Governance approval denied"

    exit 0
}

Write-Host ""

Write-Host "[APPROVED]"
Write-Host "Action permitted"

Write-Host ""
Write-Host "MCK SYNC GOVERNANCE COMPLETE"