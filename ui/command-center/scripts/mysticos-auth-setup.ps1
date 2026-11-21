[CmdletBinding()]
param([switch]$ConfirmLocal)

$ErrorActionPreference = 'Stop'
$RepoRoot = Split-Path -Parent $PSScriptRoot
$ConfigPath = Join-Path $RepoRoot '.env.mysticos-auth.ps1'
$DataRoot = Join-Path $RepoRoot 'data\auth-local'
$CredentialDir = Join-Path $DataRoot 'founder-credential'
$RegistryDir = Join-Path $DataRoot 'founder-registry'
$SessionDir = Join-Path $DataRoot 'founder-sessions'
$NonceDir = Join-Path $DataRoot 'founder-nonces'

function Stop-Setup([string]$Message) {
    Write-Host ('[BLOCKED] ' + $Message) -ForegroundColor Yellow
    exit 1
}

if ($env:NODE_ENV -eq 'production' -or $env:MYSTICOS_ENVIRONMENT -eq 'production') {
    Stop-Setup 'Production environment detected. This wizard is local-only.'
}
if ($env:OS -ne 'Windows_NT') {
    Stop-Setup 'Windows is required to apply and verify NTFS ACLs.'
}
if (-not (Get-Command icacls.exe -ErrorAction SilentlyContinue)) {
    Stop-Setup 'icacls.exe is required.'
}
if (Test-Path -LiteralPath $ConfigPath) {
    Stop-Setup 'Local auth config already exists. Refusing to overwrite keys or settings.'
}

$NodeVersion = & node --version 2>$null
if ($LASTEXITCODE -ne 0 -or $NodeVersion -notmatch '^v24\.18\.') {
    Stop-Setup 'Node.js 24.18.x is required. No files were changed.'
}

Write-Host ''
Write-Host 'MysticOS Auth Setup - LOCAL ONLY' -ForegroundColor Cyan
Write-Host 'Prepares private local directories and independent step-up keys.'
Write-Host 'Does NOT provision a Founder, create a Zalo app, or start any service.'
Write-Host 'No hostname supplied; Zalo OAuth remains disabled.'
if (-not $ConfirmLocal) {
    $Confirmation = Read-Host 'Type LOCAL to continue'
    if ($Confirmation -cne 'LOCAL') {
        Stop-Setup 'Cancelled. No files were changed.'
    }
}
else {
    Write-Host '[CONFIRMED] Explicit -ConfirmLocal switch received.'
}

$Identity = [Security.Principal.WindowsIdentity]::GetCurrent()
$UserSid = $Identity.User.Value
if (-not $UserSid) {
    Stop-Setup 'Could not resolve current Windows user SID.'
}

$Directories = @($DataRoot, $CredentialDir, $RegistryDir, $SessionDir, $NonceDir)
foreach ($Directory in $Directories) {
    New-Item -ItemType Directory -Path $Directory -Force | Out-Null
    & icacls.exe $Directory /inheritance:r /grant:r ('*' + $UserSid + ':(OI)(CI)F') '*S-1-5-18:(OI)(CI)F' | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Stop-Setup 'Could not restrict NTFS permissions on a local auth directory.'
    }
}

function New-LocalKey {
    $Bytes = New-Object byte[] 32
    $Generator = [Security.Cryptography.RandomNumberGenerator]::Create()
    try {
        $Generator.GetBytes($Bytes)
        return [Convert]::ToBase64String($Bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_')
    }
    finally {
        [Array]::Clear($Bytes, 0, $Bytes.Length)
        $Generator.Dispose()
    }
}

$SigningKey = New-LocalKey
$ServiceKey = New-LocalKey
while ($ServiceKey -ceq $SigningKey) {
    $ServiceKey = New-LocalKey
}

function Quote-PowerShellLiteral([string]$Value) {
    $Quote = [string][char]39
    return $Quote + $Value.Replace($Quote, ($Quote + $Quote)) + $Quote
}

$CredentialPath = Join-Path $CredentialDir 'founder.json'
$RegistryPath = Join-Path $RegistryDir 'identity.sqlite'
$SessionPath = Join-Path $SessionDir 'sessions.sqlite'
$NoncePath = Join-Path $NonceDir 'service-nonces.sqlite'
$TemplatePath = Join-Path $PSScriptRoot 'mysticos-auth-local-config.template.ps1'

if (-not (Test-Path -LiteralPath $TemplatePath -PathType Leaf)) {
    Stop-Setup 'Local auth config template is missing.'
}

$Config = Get-Content -LiteralPath $TemplatePath -Raw
$Config = $Config.Replace('__CREDENTIAL_PATH__', (Quote-PowerShellLiteral $CredentialPath))
$Config = $Config.Replace('__REGISTRY_PATH__', (Quote-PowerShellLiteral $RegistryPath))
$Config = $Config.Replace('__SESSION_PATH__', (Quote-PowerShellLiteral $SessionPath))
$Config = $Config.Replace('__NONCE_PATH__', (Quote-PowerShellLiteral $NoncePath))
$Config = $Config.Replace('__SIGNING_KEY__', (Quote-PowerShellLiteral $SigningKey))
$Config = $Config.Replace('__SERVICE_KEY__', (Quote-PowerShellLiteral $ServiceKey))

[System.IO.File]::WriteAllText($ConfigPath, $Config, (New-Object System.Text.UTF8Encoding($false)))
& icacls.exe $ConfigPath /inheritance:r /grant:r ('*' + $UserSid + ':F') '*S-1-5-18:F' | Out-Null
if ($LASTEXITCODE -ne 0) {
    Remove-Item -LiteralPath $ConfigPath -Force -ErrorAction SilentlyContinue
    Stop-Setup 'Could not protect generated key file. The file was removed.'
}

Write-Host ''
Write-Host '[PASS] Private local auth directories created and NTFS ACLs restricted.'
Write-Host '[PASS] Two independent 256-bit step-up keys generated; values were not displayed.'
Write-Host '[PASS] Local config written to .env.mysticos-auth.ps1 (Git-ignored).'
Write-Host '[BLOCKED] Founder Auth is not activated: no HTTPS origin or pre-provisioned Founder credential/registry.'
Write-Host '[BLOCKED] Zalo OAuth is not configured: public HTTPS callback hostname and Zalo app credentials are required.'
Write-Host 'After an HTTPS local origin and authorized Founder credential/registry exist:'
Write-Host '  . .\.env.mysticos-auth.ps1'
Write-Host '  Enable-MysticOSFounderAuthLocal -AllowedOrigin https://localhost:5173'
Write-Host '  npm run founder:auth:check'
Write-Host 'Do not paste or commit .env.mysticos-auth.ps1. No service was started.'
