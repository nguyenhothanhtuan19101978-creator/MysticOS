$ErrorActionPreference = "Stop"

$RepoRoot = (git rev-parse --show-toplevel).Trim()

if ([string]::IsNullOrWhiteSpace($RepoRoot)) {
    throw "Not inside a Git repository."
}

$HooksPath = Join-Path $RepoRoot ".githooks"

if (-not (Test-Path $HooksPath)) {
    New-Item `
        -ItemType Directory `
        -Path $HooksPath `
        -Force |
        Out-Null
}

$HookContent = @'
#!/bin/sh

powershell.exe `
    -NoProfile `
    -ExecutionPolicy Bypass `
    -File "tools/update-technical-map.ps1"

exit $?
'@

$HookNames = @(
    "post-checkout"
    "post-merge"
    "post-rewrite"
)

foreach ($HookName in $HookNames) {

    $HookPath = Join-Path $HooksPath $HookName

    [System.IO.File]::WriteAllText(
        $HookPath,
        $HookContent.Replace("`r`n", "`n"),
        (New-Object System.Text.UTF8Encoding($false))
    )
}

git config core.hooksPath .githooks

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