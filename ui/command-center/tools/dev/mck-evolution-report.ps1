Write-Host ""
Write-Host "============================"
Write-Host "MCK EVOLUTION REPORT"
Write-Host "============================"
Write-Host ""

$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
$commit = git rev-parse --short HEAD


$registryFiles = Get-ChildItem `
    -Path "tools/dev" `
    -Filter "mck-*.ps1" `
    -File `
    -ErrorAction SilentlyContinue


$capabilityCount = $registryFiles.Count


if ($capabilityCount -ge 6) {

    $maturity = 100
    $status = "OPTIMAL"
    $trend = "EXPANDING"
    $recommendation = "Continue autonomy layer"

}
elseif ($capabilityCount -ge 3) {

    $maturity = 70
    $status = "DEVELOPING"
    $trend = "STABLE"
    $recommendation = "Increase capability coverage"

}
else {

    $maturity = 40
    $status = "INITIAL"
    $trend = "BUILDING"
    $recommendation = "Create automation foundation"

}


Write-Host "[EVOLUTION SUMMARY]"
Write-Host ""

$result = [PSCustomObject]@{
    status = $status
    maturity = "$maturity %"
    capabilities = $capabilityCount
    trend = $trend
    recommendation = $recommendation
    timestamp = $timestamp
    commit = $commit
}


$result | Format-List


Write-Host ""
Write-Host "[MCK-AUTO-006.4 COMPLETE]"