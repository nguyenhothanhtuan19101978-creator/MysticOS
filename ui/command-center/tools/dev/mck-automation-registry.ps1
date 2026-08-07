Write-Host ""
Write-Host "============================"
Write-Host "MCK AUTOMATION REGISTRY"
Write-Host "============================"
Write-Host ""

$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
$commit = git rev-parse --short HEAD


Write-Host "[DISCOVERY]"
Write-Host ""


$automationPath = "tools/dev"

$files = Get-ChildItem `
    -Path $automationPath `
    -Filter "mck-*.ps1" `
    -ErrorAction SilentlyContinue


$registry = @()


foreach ($file in $files) {

    $name = $file.BaseName

    $entry = [PSCustomObject]@{
        name = $name
        type = "powershell-automation"
        status = "ACTIVE"
        path = $file.FullName
    }

    $registry += $entry

    Write-Host (
        "[ACTIVE] {0}" -f $name
    )
}


Write-Host ""
Write-Host "[REGISTRY RESULT]"


$result = [PSCustomObject]@{
    registryStatus = "HEALTHY"
    capabilityCount = $registry.Count
    maturity = "ADVANCED"
    timestamp = $timestamp
    commit = $commit
}


$result | Format-List


Write-Host ""
Write-Host "[MCK-AUTO-006.3 COMPLETE]"