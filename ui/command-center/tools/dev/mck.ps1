# ==========================================
# MCK ORCHESTRATOR v2.0
# MysticOS Development Control Plane
# ==========================================

param(
    [Parameter(Position=0)]
    [string]$Command = "status"
)

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================="
Write-Host "MCK ORCHESTRATOR v2.0"
Write-Host "============================="
Write-Host ""

function Invoke-MCK {

    param(
        [string]$Name,
        [string]$Script
    )

    Write-Host ""
    Write-Host "[CHECK] $Name"

    powershell `
        -ExecutionPolicy Bypass `
        -File $Script

    if ($LASTEXITCODE -ne 0) {

        Write-Host "[ERROR] $Name Failed"
        exit 1
    }

    Write-Host "[PASS] $Name"
}


$ToolPath = Join-Path `
    $PSScriptRoot `
    ""


switch ($Command.ToLower()) {


    "commit" {

        Invoke-MCK `
            "Commit Automation" `
            "$PSScriptRoot/mck-commit.ps1"

        break
    }


    "validate" {

        Invoke-MCK `
            "Validation" `
            "$PSScriptRoot/mck-validate.ps1"

        break
    }


    "checkpoint" {

        Invoke-MCK `
            "Checkpoint" `
            "$PSScriptRoot/mck-checkpoint.ps1"

        break
    }


    "release" {

        Invoke-MCK `
            "Release" `
            "$PSScriptRoot/mck-release.ps1"

        break
    }


    "recovery" {

        Invoke-MCK `
            "Recovery" `
            "$PSScriptRoot/mck-recovery.ps1"

        break
    }


    "status" {

        Invoke-MCK `
            "Status" `
            "$PSScriptRoot/mck-status.ps1"

        break
    }


    "session" {

        Invoke-MCK `
            "Session" `
            "$PSScriptRoot/mck-session.ps1"

        break
    }


    "hygiene" {

        Invoke-MCK `
            "Hygiene" `
            "$PSScriptRoot/mck-hygiene.ps1"

        break
    }


    "guardian" {

        Invoke-MCK `
            "Guardian" `
            "$PSScriptRoot/mck-guardian.ps1"

        break
    }


    "pipeline" {

        Invoke-MCK `
            "Pipeline" `
            "$PSScriptRoot/mck-pipeline.ps1"

        break
    }


    "loop" {

        Write-Host ""
        Write-Host "[MCK] Autonomous Development Loop"
        Write-Host ""

        Invoke-MCK `
            "Loop" `
            "$PSScriptRoot/mck-loop.ps1"

        break
    }


    default {

        Write-Host ""
        Write-Host "[ERROR] Unknown MCK Command"
        Write-Host ""

        Write-Host "Available Commands:"
        Write-Host ""

        Write-Host " commit"
        Write-Host " validate"
        Write-Host " checkpoint"
        Write-Host " release"
        Write-Host " recovery"
        Write-Host " status"
        Write-Host " session"
        Write-Host " hygiene"
        Write-Host " guardian"
        Write-Host " pipeline"
        Write-Host " loop"

        exit 1
    }

}


Write-Host ""
Write-Host "============================="
Write-Host "MCK ORCHESTRATOR COMPLETE"
Write-Host "============================="
Write-Host ""