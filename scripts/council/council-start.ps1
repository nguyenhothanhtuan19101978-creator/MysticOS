[CmdletBinding()]
param(
    [string]$MachineLabel = $env:COUNCIL_MACHINE,
    [switch]$Fetch
)

$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path

if ([string]::IsNullOrWhiteSpace($MachineLabel)) {
    $MachineLabel = $env:COMPUTERNAME
}

function Write-Section {
    param([string]$Title)
    Write-Host ''
    Write-Host ('=== {0} ===' -f $Title) -ForegroundColor Cyan
}

Write-Host 'MysticOS Council - START OF SESSION' -ForegroundColor Green
Write-Host ('Machine label : {0}' -f $MachineLabel)
Write-Host ('Repository    : {0}' -f $repoRoot)
Write-Host ('Started       : {0}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz'))
Write-Host ('PowerShell    : {0}' -f $PSVersionTable.PSVersion)

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    throw 'Git was not found on PATH. No repository changes were made.'
}

Write-Section 'Git state'
& git -C $repoRoot status --short --branch
if ($LASTEXITCODE -ne 0) { throw 'git status failed.' }

$branchName = ((& git -C $repoRoot rev-parse --abbrev-ref HEAD) -join '').Trim()
if ($LASTEXITCODE -ne 0) { throw 'Could not read current branch.' }
$commitSha = ((& git -C $repoRoot rev-parse HEAD) -join '').Trim()
if ($LASTEXITCODE -ne 0) { throw 'Could not read current commit.' }
Write-Host ('Branch        : {0}' -f $branchName)
Write-Host ('Commit        : {0}' -f $commitSha)
Write-Host 'Working changes (if any):'
& git -C $repoRoot status --short
if ($LASTEXITCODE -ne 0) { throw 'Could not list working changes.' }

if ($Fetch) {
    Write-Section 'Fetching origin (requested by -Fetch)'
    & git -C $repoRoot fetch origin
    if ($LASTEXITCODE -ne 0) { throw 'git fetch origin failed; inspect network/authentication.' }
    & git -C $repoRoot status --short --branch
}

Write-Section 'Available tools'
foreach ($name in @('node', 'npm', 'npx', 'git', 'rg')) {
    $command = Get-Command $name -ErrorAction SilentlyContinue
    if ($command) {
        Write-Host ('{0,-8} {1}' -f $name, $command.Source)
    } else {
        Write-Host ('{0,-8} NOT FOUND' -f $name) -ForegroundColor Yellow
    }
}
foreach ($name in @('node', 'npm', 'git')) {
    if (Get-Command $name -ErrorAction SilentlyContinue) {
        $version = & $name --version 2>&1
        Write-Host ('{0} version: {1}' -f $name, ($version -join ' '))
    }
}

Write-Section 'Latest handoff'
$logPath = Join-Path $repoRoot 'docs\council\SESSION-LOG.md'
if (Test-Path -LiteralPath $logPath) {
    Get-Content -LiteralPath $logPath -Encoding UTF8 -Tail 45
} else {
    Write-Warning 'SESSION-LOG.md was not found. Check out the manual branch or restore the file.'
}

Write-Section 'Before editing'
Write-Host '1. Confirm branch, commit, and working-tree state.'
Write-Host '2. Read the latest handoff and choose a measurable objective.'
Write-Host '3. Preserve all existing changes; do not reset to make machines match.'
Write-Host '4. If you need remote status, run this script with -Fetch and inspect the result.'
Write-Host 'This script is read-only unless -Fetch is specified; it does not edit source files.'
