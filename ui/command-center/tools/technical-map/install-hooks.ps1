$ErrorActionPreference = "Stop"

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..\..")).Path

if ([string]::IsNullOrWhiteSpace($RepoRoot)) {
    throw "Not inside a Git repository."
}

$CommandCenterRoot = Join-Path $RepoRoot "ui\command-center"
$HooksPath = Join-Path $CommandCenterRoot ".githooks"

if (-not (Test-Path $HooksPath)) {
    New-Item -ItemType Directory -Path $HooksPath -Force | Out-Null
}

$HookContent = @(
    "#!/bin/sh"
    ""
    'REPO_ROOT="$(git rev-parse --show-toplevel)" || exit 1'
    'powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$REPO_ROOT/ui/command-center/tools/update-technical-map.ps1"'
    "exit `$?"
    ""
) -join "`n"
$HookNames = @(
    "post-checkout"
    "post-merge"
    "post-rewrite"
)

foreach ($HookName in $HookNames) {

    $HookPath = Join-Path $HooksPath $HookName

    [System.IO.File]::WriteAllText(
        $HookPath,
        ($HookContent.Replace("`r`n", "`n") + "`n"),
        (New-Object System.Text.UTF8Encoding($false))
    )
}

git config core.hooksPath ui/command-center/.githooks

Write-Host ""
Write-Host "============================================================"
Write-Host "MysticOS Technical Map Hooks"
Write-Host "============================================================"
Write-Host ("Repository : {0}" -f $RepoRoot)
Write-Host ("Hooks path : {0}" -f $HooksPath)
Write-Host "Installed  : post-checkout"
Write-Host "Installed  : post-merge"
Write-Host "Installed  : post-rewrite"
Write-Host "============================================================"
