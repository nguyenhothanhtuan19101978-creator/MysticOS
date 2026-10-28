Write-Host ""
Write-Host "============================"
Write-Host "MCK AUTONOMOUS BOOTSTRAP"
Write-Host "============================"
Write-Host ""

$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"

$branch = git branch --show-current
$commit = git rev-parse --short HEAD

$status = git status --short


Write-Host "[SYSTEM STATE]"
Write-Host ""

Write-Host "Branch : $branch"
Write-Host "Commit : $commit"


if ([string]::IsNullOrEmpty($status)) {

    $workspace = "CLEAN"

}
else {

    $workspace = "CHANGES DETECTED"

}


Write-Host "Workspace : $workspace"


Write-Host ""
Write-Host "[AUTOMATION DISCOVERY]"


$automationCount = (
    Get-ChildItem `
    -Path "tools/dev" `
    -Filter "mck-*.ps1" `
    -File `
    -ErrorAction SilentlyContinue
).Count


Write-Host "Capabilities : $automationCount"


Write-Host ""
Write-Host "[BOOTSTRAP CONTEXT]"


$context = [PSCustomObject]@{
    branch = $branch
    commit = $commit
    workspace = $workspace
    automationCapabilities = $automationCount
    bootstrapStatus = "READY"
    timestamp = $timestamp
}


$context | Format-List


Write-Host ""
Write-Host "[NEXT RECOMMENDATION]"

if ($automationCount -ge 8) {

    Write-Host "Continue Development Autonomy Expansion"

}
else {

    Write-Host "Expand Automation Capability"

}


Write-Host ""
Write-Host "[MCK-AUTO-006.5 COMPLETE]"