param(
    [ValidateSet("inspect","validate","checkpoint","release")]
    [string]$Mode = "inspect"
)

Write-Host ""
Write-Host "============================"
Write-Host "MCK ORCHESTRATOR v1.0"
Write-Host "============================"
Write-Host ""

$ErrorActionPreference = "Stop"

function Run-Step($title, $command) {

    Write-Host ""
    Write-Host "[RUN] $title"

    try {
        Invoke-Expression $command

        if ($LASTEXITCODE -ne 0) {
            throw "$title failed"
        }

        Write-Host "[PASS] $title"
    }
    catch {
        Write-Host "[ERROR] $title"
        Write-Host $_
        exit 1
    }
}

Write-Host "[MODE] $Mode"

switch ($Mode) {

    "inspect" {

        Run-Step `
        "State Inspection" `
        ".\tools\dev\mck-state-inspector.ps1"
    }

    "validate" {

        Run-Step `
        "TypeScript Validation" `
        "npx tsc --noEmit"
    }

    "checkpoint" {

        Run-Step `
        "Checkpoint Validation" `
        ".\tools\dev\mck-checkpoint.ps1"
    }

    "release" {

        Run-Step `
        "State Inspection" `
        ".\tools\dev\mck-state-inspector.ps1"

        Run-Step `
        "TypeScript Validation" `
        "npx tsc --noEmit"

        Write-Host ""
        Write-Host "[READY] Release pipeline ready"
    }
}

Write-Host ""
Write-Host "============================"
Write-Host "MCK ORCHESTRATOR COMPLETE"
Write-Host "============================"