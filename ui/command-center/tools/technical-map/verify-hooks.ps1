$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================================================"
Write-Host "MysticOS Technical Map Hook Verification"
Write-Host "============================================================"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..\..")).Path
$hooksPath = (git config --get core.hooksPath).Trim()

if (-not $hooksPath) {
    throw "core.hooksPath is not configured."
}

$resolvedHooksPath = if ([IO.Path]::IsPathRooted($hooksPath)) {
    $hooksPath
} else {
    Join-Path $repoRoot $hooksPath
}

Write-Host "Repository : $repoRoot"
Write-Host "Hooks path : $resolvedHooksPath"

if (-not (Test-Path $resolvedHooksPath -PathType Container)) {
    throw "Hooks directory does not exist: $resolvedHooksPath"
}

$requiredHooks = @(
    "post-checkout",
    "post-merge",
    "post-rewrite"
)

$failed = $false

foreach ($hook in $requiredHooks) {
    $hookFile = Join-Path $resolvedHooksPath $hook

    if (Test-Path $hookFile -PathType Leaf) {
        Write-Host "Verified   : $hook"
    } else {
        Write-Host "Missing    : $hook" -ForegroundColor Red
        $failed = $true
    }
}

$installer = Join-Path $repoRoot "ui\command-center\tools\technical-map\install-hooks.ps1"

if (Test-Path $installer -PathType Leaf) {
    Write-Host "Verified   : install-hooks.ps1"
} else {
    Write-Host "Missing    : install-hooks.ps1" -ForegroundColor Red
    $failed = $true
}

if ($failed) {
    Write-Host "============================================================"
    Write-Host "RESULT: FAILED" -ForegroundColor Red
    Write-Host "============================================================"
    exit 1
}

Write-Host "============================================================"
Write-Host "RESULT: PASS" -ForegroundColor Green
Write-Host "============================================================"
