param(
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================="
Write-Host "MCK HEALER v1.0"
Write-Host "============================="
Write-Host ""

function Invoke-MCKStep {

    param(
        [string]$Name,
        [string]$Script,
        [string]$Arguments = ""
    )

    Write-Host ""
    Write-Host "[$Name]"

    if ($Arguments -ne "") {

        powershell `
            -ExecutionPolicy Bypass `
            -File $Script `
            $Arguments

    }
    else {

        powershell `
            -ExecutionPolicy Bypass `
            -File $Script

    }


    if ($LASTEXITCODE -ne 0) {

        Write-Host "[ERROR] $Name Failed"
        exit 1

    }

    Write-Host "[PASS] $Name"
}


#
# Phase 1
# Diagnostics
#

Invoke-MCKStep `
    "DIAGNOSE" `
    "$PSScriptRoot/mck-diagnostics.ps1"


#
# Phase 2
# Repair Decision
#

Write-Host ""
Write-Host "[DECISION]"

if ($DryRun) {

    Write-Host "Safe Repair Simulation"

    Invoke-MCKStep `
        "REPAIR DRY RUN" `
        "$PSScriptRoot/mck-repair.ps1" `
        "-DryRun"

}
else {

    Write-Host "Safe Repair Enabled"

    Invoke-MCKStep `
        "REPAIR" `
        "$PSScriptRoot/mck-repair.ps1"

}



#
# Phase 3
# Validation
#

Invoke-MCKStep `
    "VALIDATE" `
    "$PSScriptRoot/mck-validate.ps1"



#
# Final Report
#

Write-Host ""
Write-Host "============================="
Write-Host "MCK HEALING COMPLETE"
Write-Host "============================="

Write-Host ""

Write-Host "Status:"
Write-Host "READY"

Write-Host ""