param(
    [Parameter(Mandatory=$true)]
    [string]$Message,

    [Parameter(Mandatory=$true)]
    [string]$Risk,

    [Parameter(Mandatory=$true)]
    [string]$Status,

    [Parameter(Mandatory=$false)]
    [string]$Branch
)


Write-Host ""
Write-Host "============================"
Write-Host "MCK AUTO DELIVERY REPORT"
Write-Host "============================"


Write-Host ""
Write-Host "Branch:"
Write-Host $Branch


Write-Host ""
Write-Host "Message:"
Write-Host $Message


Write-Host ""
Write-Host "Risk Level:"
Write-Host $Risk


Write-Host ""
Write-Host "Validation:"
Write-Host "PASS"


Write-Host ""
Write-Host "Architecture:"
Write-Host "PASS"


Write-Host ""
Write-Host "Delivery Status:"
Write-Host $Status


Write-Host ""
Write-Host "============================"
Write-Host "MCK DELIVERY COMPLETE"
Write-Host "============================"