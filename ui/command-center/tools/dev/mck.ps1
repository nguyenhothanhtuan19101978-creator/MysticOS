param(
    [Parameter(Position=0)]
    [ValidateSet(
        "session",
        "health",
        "validate",
        "hygiene",
        "guardian",
        "status",
        "checkpoint",
        "release",
        "recover"
    )]
    [string]$Command = "health",

    [string]$Message = "",
    [string[]]$Files = @()
)

$Root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)

function Run-MckScript {
    param(
        [string]$Script,
        [string[]]$Args
    )

    $Path = Join-Path $PSScriptRoot $Script

    if (!(Test-Path $Path)) {
        Write-Host "[ERROR] Missing: $Script"
        exit 1
    }

    Write-Host ""
    Write-Host "[MCK] Running $Script"
    Write-Host ""

    powershell -ExecutionPolicy Bypass -File $Path @Args

    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] $Script Failed"
        exit 1
    }

    Write-Host "[PASS] $Script"
}

Write-Host ""
Write-Host "============================="
Write-Host "MCK ORCHESTRATOR v1.0"
Write-Host "============================="


switch ($Command) {

    "session" {
        Run-MckScript "mck-session.ps1"
    }

    "health" {

        Run-MckScript "mck-status.ps1"

        Run-MckScript "mck-validate.ps1"

        Run-MckScript "mck-hygiene.ps1"

        Run-MckScript "mck-guardian.ps1"
    }

    "validate" {
        Run-MckScript "mck-validate.ps1"
    }

    "hygiene" {
        Run-MckScript "mck-hygiene.ps1"
    }

    "guardian" {
        Run-MckScript "mck-guardian.ps1"
    }

    "status" {
        Run-MckScript "mck-status.ps1"
    }

    "checkpoint" {
        Run-MckScript "mck-checkpoint.ps1"
    }

    "recover" {
        Run-MckScript "mck-recovery.ps1"
    }

    "release" {

        if ([string]::IsNullOrWhiteSpace($Message)) {
            Write-Host "[ERROR] Release requires Message"
            exit 1
        }

        Run-MckScript "mck-release.ps1" @(
            "-Message",
            $Message
        )
    }
}


Write-Host ""
Write-Host "============================="
Write-Host "MCK ORCHESTRATOR COMPLETE"
Write-Host "============================="