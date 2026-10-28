param(
    [Parameter(Mandatory=$true)]
    [string]$Files
)

Write-Host ""
Write-Host "============================"
Write-Host "MCK RISK ANALYZER"
Write-Host "============================"

$risk = "LOW"

if ($Files -match "src/core/kernel") {
    $risk = "CRITICAL"
}
elseif ($Files -match "src/core/agent") {
    $risk = "HIGH"
}
elseif ($Files -match "src/core/runtime") {
    $risk = "HIGH"
}
elseif ($Files -match "src/core") {
    $risk = "MEDIUM"
}

Write-Host "Changed:"
Write-Host $Files

Write-Host ""
Write-Host "Risk Level:"
Write-Host $risk

if ($risk -eq "CRITICAL") {
    Write-Host "[WARNING] Kernel Impact Detected"
}

exit 0