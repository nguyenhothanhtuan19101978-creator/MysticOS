[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$RepoRoot = Split-Path -Parent $PSScriptRoot
$ConfigPath = Join-Path $RepoRoot '.env.mysticos-auth.ps1'
$AuthOrchestrator = Join-Path $PSScriptRoot 'mysticos-auth-local-session.ps1'
$Bootstrap = Join-Path $RepoRoot 'tools\environment-bootstrap\bootstrap.mjs'

if ($env:NODE_ENV -eq 'production' -or $env:MYSTICOS_ENVIRONMENT -eq 'production') {
    Write-Host '[BLOCKED] npm run dev refuses to run in a production environment.' -ForegroundColor Yellow
    exit 1
}

if (Test-Path -LiteralPath $ConfigPath -PathType Leaf) {
    if (-not (Test-Path -LiteralPath $AuthOrchestrator -PathType Leaf)) {
        Write-Host '[BLOCKED] Local Auth orchestrator script is missing.' -ForegroundColor Yellow
        exit 1
    }
    Write-Host '[mysticos-dev] Local Auth configuration detected; running the integrated security preflight.'
    & $AuthOrchestrator -RunDev
    exit $LASTEXITCODE
}

if (-not (Test-Path -LiteralPath $Bootstrap -PathType Leaf)) {
    Write-Host '[BLOCKED] MysticOS environment bootstrap is missing.' -ForegroundColor Yellow
    exit 1
}

Write-Host '[mysticos-dev] No Local Auth config detected; starting the standard fail-closed development bootstrap.'
Push-Location $RepoRoot
try {
    & node $Bootstrap
    $ExitCode = $LASTEXITCODE
}
finally {
    Pop-Location
}
if ($null -eq $ExitCode) { $ExitCode = 1 }
exit $ExitCode
