param(
    [Parameter(Mandatory=$true)]
    [string]$Milestone,

    [Parameter(Mandatory=$true)]
    [string]$Message
)


Write-Host ""
Write-Host "============================="
Write-Host "MCK RELEASE v1.0"
Write-Host "============================="


Write-Host ""

Write-Host "[CHECK] Validation"

.\tools\dev\mck-validate.ps1

if ($LASTEXITCODE -ne 0) {

    Write-Host "[ERROR] Validation Failed"
    exit 1

}

Write-Host "[PASS] Validation Ready"


Write-Host ""

$branch = git branch --show-current

$head = git log -1 --oneline


Write-Host "[RELEASE]"
Write-Host "Milestone:"
Write-Host $Milestone

Write-Host ""

Write-Host "Message:"
Write-Host $Message

Write-Host ""

Write-Host "Branch:"
Write-Host $branch

Write-Host ""

Write-Host "HEAD:"
Write-Host $head


Write-Host ""

Write-Host "[CHECKPOINT]"

.\tools\dev\mck-checkpoint.ps1 `
-Next $Milestone


Write-Host ""

Write-Host "============================="
Write-Host "MCK RELEASE COMPLETE"
Write-Host "============================="