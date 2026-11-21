[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'

$RepoRoot = Split-Path -Parent $PSScriptRoot
$ConfigPath = Join-Path $RepoRoot '.env.mysticos-auth.ps1'
$SessionDatabasePath = Join-Path $RepoRoot 'data\auth-local\founder-sessions\sessions.sqlite'

if ($env:NODE_ENV -eq 'production' -or $env:MYSTICOS_ENVIRONMENT -eq 'production') {
    throw 'MysticOS local Auth check refuses to run in production.'
}
if ($env:OS -ne 'Windows_NT') {
    throw 'MysticOS local Auth check requires Windows PowerShell with NTFS ACL support.'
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
    throw 'Local Founder provisioning paths were not loaded into this PowerShell process.'
}

# The session database location is deterministic local setup metadata, not a secret.
# The read-only preflight inspects its parent and does not create the database.
$env:MYSTICOS_FOUNDER_AUTH_SESSION_DB_PATH = $SessionDatabasePath

Write-Host '[PASS] Local Auth config loaded and Founder provisioning paths are ready.'
Write-Host '[INFO] Running read-only preflight in this same process so its environment is inherited.'
Write-Host '[INFO] This does not provision a Founder, activate Founder Auth, create databases, or enable Zalo OAuth.'

Push-Location $RepoRoot
try {
    & npm.cmd run founder:auth:check
    $PreflightExitCode = $LASTEXITCODE
}
finally {
    Pop-Location
}

if ($null -eq $PreflightExitCode) {
    throw 'Founder Auth preflight did not return an exit code.'
}
exit $PreflightExitCode
