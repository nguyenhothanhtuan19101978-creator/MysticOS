#requires -Version 5.1
[CmdletBinding()]
param(
    [switch]$Check,
    [switch]$CaptureBaseline
)

$ErrorActionPreference = 'Stop'
$RepoRoot = Split-Path -Parent $PSScriptRoot
$AuthConfig = Join-Path $RepoRoot '.env.mysticos-auth.ps1'
$BootstrapCheck = Join-Path $RepoRoot 'tools\environment-bootstrap\bootstrap.mjs'
$BaselineTool = Join-Path $RepoRoot 'tools\reality-proof-verifier\capture-local-baseline.ts'

function Stop-AuthoritySetup([string]$Message) {
    Write-Host ('[BLOCKED] ' + $Message) -ForegroundColor Yellow
    exit 1
}
function Invoke-Npm([string[]]$Arguments) {
    Push-Location $RepoRoot
    try {
        & npm.cmd @Arguments
        if ($LASTEXITCODE -ne 0) {
            Stop-AuthoritySetup ('Command failed: npm ' + ($Arguments -join ' '))
        }
    }
    finally {
        Pop-Location
    }
}

if ($env:NODE_ENV -eq 'production' -or $env:MYSTICOS_ENVIRONMENT -eq 'production') {
    Stop-AuthoritySetup 'This package is local-only and refuses production environments.'
}
if ($env:OS -ne 'Windows_NT') {
    Stop-AuthoritySetup 'Windows is required for local NTFS ACL protections.'
}
if (-not (Test-Path -LiteralPath $BootstrapCheck -PathType Leaf) -or
    -not (Test-Path -LiteralPath $BaselineTool -PathType Leaf)) {
    Stop-AuthoritySetup 'Required MysticOS bootstrap or Reality Proof baseline tool is missing.'
}
if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
    Stop-AuthoritySetup 'npm.cmd is unavailable. No files were changed.'
}

Write-Host ''
Write-Host 'MysticOS Authority & Identity Bootstrap — WINDOWS LOCAL' -ForegroundColor Cyan
Write-Host 'The coordinator does not enable production authority, invent Founder identity, or configure placeholder Zalo callbacks.'
Write-Host ''

if ($Check.IsPresent) {
    if (Test-Path -LiteralPath $AuthConfig -PathType Leaf) {
        Write-Host '[INFO] Local Founder Auth config exists; running its guarded read-only preflight.'
        Invoke-Npm @('run', 'mysticos:auth:local')
    }
    else {
        Write-Host '[INFO] Founder Auth local config is absent; running the fail-closed repository preflight.'
        Invoke-Npm @('run', 'mysticos:bootstrap:check')
    }
    Write-Host '[PENDING] Reality Proof is not authoritative until its signing authority, public trust anchor, and independently approved baseline are provisioned.'
    Write-Host '[OPTIONAL_DISABLED] Zalo remains disabled in the Windows local profile.'
    exit 0
}

if (-not (Test-Path -LiteralPath $AuthConfig -PathType Leaf)) {
    Write-Host '[STEP 1/3] Prepare protected Founder Auth local storage and independent step-up keys.'
    Write-Host 'This does not create a Founder credential, registry identity, session, or grant.'
    $Consent = Read-Host 'Type PREPARE LOCAL FOUNDER AUTH to continue'
    if ($Consent -cne 'PREPARE LOCAL FOUNDER AUTH') {
        Stop-AuthoritySetup 'Cancelled. No Founder Auth setup was started.'
    }
    Invoke-Npm @('run', 'mysticos:auth:setup', '--', '-ConfirmLocal')
}
else {
    Write-Host '[STEP 1/3] Existing Founder Auth config detected; it will not be overwritten.'
}

Write-Host ''
Write-Host '[STEP 2/3] Reality Proof local authority'
Write-Host 'A local capture is only a candidate. It is not an approved trust anchor.'
Write-Host 'The verifier signing key, access token, public-key trust anchor, and approved fingerprint are never auto-created or silently trusted by this coordinator.'
$CaptureChoice = 'N'
if ($CaptureBaseline.IsPresent) {
    $CaptureChoice = 'Y'
}
else {
    $CaptureChoice = Read-Host 'Is MysticOS running on loopback, and should a review candidate be captured now? (Y/N)'
}
if ($CaptureChoice -match '^(Y|YES)$') {
    $Target = Read-Host 'Exact loopback HTTP target URL [http://127.0.0.1:5173/]'
    if ([string]::IsNullOrWhiteSpace($Target)) {
        $Target = 'http://127.0.0.1:5173/'
    }
    if ($Target -notmatch '^http://(localhost|127\.0\.0\.1|\[::1\])(:[0-9]+)?(/[^?#]*)?$') {
        Stop-AuthoritySetup 'Baseline capture accepts only an explicit loopback HTTP URL. No authority was enabled.'
    }
    Invoke-Npm @('run', 'reality-proof:capture-local-baseline', '--', $Target)
    Write-Host '[PENDING] Inspect the JSON and paired PNG independently. Do not provision the fingerprint without review and explicit approval.'
}
else {
    Write-Host '[PENDING] No baseline candidate captured. Reality Proof remains fail-closed.'
}

Write-Host ''
Write-Host '[STEP 3/3] Zalo Social Login'
Write-Host '[OPTIONAL_DISABLED] No public HTTPS callback or Zalo app credentials are assumed in Windows local development.'
Write-Host 'Configure Zalo only with a real Zalo Social API app and exact public HTTPS callback. Never place App Secret in chat, source control, or VITE_* variables.'

Write-Host ''
Write-Host 'Founder provisioning remains a separate, explicitly authorized operation:'
Write-Host '  npm run founder:provision'
Write-Host '  npm run founder:identity:provision'
Write-Host 'Run these only with authorization and an approved Founder ID and approval record.'
Write-Host ''
Write-Host 'Run the consolidated read-only check with:'
Write-Host '  npm run mysticos:authority:check'
Write-Host ''
Write-Host '[COMPLETE] Local preparation coordinator finished. It does not declare the three authorities READY.'
