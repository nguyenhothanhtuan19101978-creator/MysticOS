[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'

$RepoRoot = Split-Path -Parent $PSScriptRoot
$ConfigPath = Join-Path $RepoRoot '.env.mysticos-auth.ps1'

if ($env:NODE_ENV -eq 'production' -or $env:MYSTICOS_ENVIRONMENT -eq 'production') {
    throw 'MysticOS local Auth config loader refuses to run in production.'
}
if ($env:OS -ne 'Windows_NT') {
    throw 'MysticOS local Auth config loader requires Windows PowerShell with NTFS ACL support.'
}
if (-not (Test-Path -LiteralPath $ConfigPath -PathType Leaf)) {
    throw 'Local Auth config is missing. Run npm run mysticos:auth:setup -- -ConfirmLocal first.'
}

. $ConfigPath

$PathSetter = Get-Command Set-MysticOSFounderProvisioningPaths -CommandType Function -ErrorAction SilentlyContinue
if (-not $PathSetter) {
    throw 'Local Auth config does not define Set-MysticOSFounderProvisioningPaths. Re-run the supported local setup recovery process.'
}

Set-MysticOSFounderProvisioningPaths

if (-not $env:MYSTICOS_FOUNDER_CREDENTIAL_FILE -or -not $env:MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH) {
    throw 'Local Founder provisioning paths were not loaded into this PowerShell session.'
}

Write-Host '[PASS] Local Auth config loaded and Founder provisioning paths are ready.'
Write-Host '[INFO] This does not provision a Founder, activate Founder Auth, or enable Zalo OAuth.'
