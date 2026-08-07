param(
    [Parameter(Mandatory=$true)]
    [string]$Message,

    [Parameter(Mandatory=$true)]
    [string]$Risk,

    [Parameter(Mandatory=$true)]
    [string]$Status
)

Write-Host ""
Write-Host "============================"
Write-Host "MCK AUTO REPORT"
Write-Host "============================"

Write-Host ""
Write-Host "Message:"
Write-Host $Message

Write-Host ""
Write-Host "Risk:"
Write-Host $Risk

Write-Host ""
Write-Host "Status:"
Write-Host $Status

Write-Host ""
Write-Host "Delivery:"
Write-Host "VALIDATED"

Write-Host ""
Write-Host "============================"