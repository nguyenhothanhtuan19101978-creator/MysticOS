param(
    [string]$Message = "Autonomous Development Loop"
)

Write-Host ""
Write-Host "============================="
Write-Host "MCK LOOP v1.0"
Write-Host "============================="
Write-Host ""

$Root = Split-Path $PSScriptRoot -Parent

function Invoke-Step {
    param(
        [string]$Name,
        [string]$Command
    )

    Write-Host ""
    Write-Host "[CHECK] $Name"

    Invoke-Expression $Command

    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] $Name Failed"
        exit 1
    }

    Write-Host "[PASS] $Name"
}


Invoke-Step `
    "Validation" `
    "powershell -ExecutionPolicy Bypass -File tools/dev/mck-validate.ps1"


Invoke-Step `
    "Hygiene" `
    "powershell -ExecutionPolicy Bypass -File tools/dev/mck-hygiene.ps1"


Invoke-Step `
    "Guardian" `
    "powershell -ExecutionPolicy Bypass -File tools/dev/mck-guardian.ps1"


Invoke-Step `
    "Checkpoint" `
    "powershell -ExecutionPolicy Bypass -File tools/dev/mck-checkpoint.ps1"


Write-Host ""
Write-Host "============================="
Write-Host "MCK LOOP COMPLETE"
Write-Host "============================="
Write-Host ""

Write-Host "Status:"
Write-Host "READY"

Write-Host ""