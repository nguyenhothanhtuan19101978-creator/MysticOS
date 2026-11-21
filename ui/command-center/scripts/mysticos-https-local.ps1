[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$RepoRoot = Split-Path -Parent $PSScriptRoot
$DataRoot = Join-Path $RepoRoot 'data\auth-local'
$CaddyDir = Join-Path $DataRoot 'caddy'
$Caddyfile = Join-Path $CaddyDir 'Caddyfile'

if ($env:NODE_ENV -eq 'production' -or $env:MYSTICOS_ENVIRONMENT -eq 'production') {
    throw 'MysticOS local HTTPS setup refuses to run in production.'
}
if ($env:OS -ne 'Windows_NT') {
    throw 'This local HTTPS setup currently requires Windows.'
}
$caddy = Get-Command caddy.exe -ErrorAction SilentlyContinue
if (-not $caddy) {
    throw 'Caddy is not installed or caddy.exe is not on PATH. Install the official Caddy Windows binary, then rerun npm run mysticos:https:setup.'
}
$version = & $caddy.Source version
if ($LASTEXITCODE -ne 0 -or -not $version) {
    throw 'Caddy could not report its version. No config was written.'
}

New-Item -ItemType Directory -Path $CaddyDir -Force | Out-Null
$identity = [Security.Principal.WindowsIdentity]::GetCurrent()
$userSid = $identity.User.Value
if (-not $userSid) {
    throw 'Could not resolve current Windows user SID.'
}

$content = @'
https://localhost:5173 {
    bind 127.0.0.1
    tls internal
    encode zstd gzip
    reverse_proxy 127.0.0.1:5174
}
'@

if (Test-Path -LiteralPath $Caddyfile) {
    $existing = Get-Content -LiteralPath $Caddyfile -Raw
    if ($existing -cne $content) {
        throw 'A different local Caddyfile already exists. Refusing to overwrite it.'
    }
}
else {
    [System.IO.File]::WriteAllText($Caddyfile, $content, (New-Object System.Text.UTF8Encoding($false)))
}

& icacls.exe $CaddyDir /inheritance:r /grant:r ('*' + $userSid + ':(OI)(CI)F') '*S-1-5-18:(OI)(CI)F' | Out-Null
if ($LASTEXITCODE -ne 0) {
    throw 'Could not restrict the local Caddy config directory ACL.'
}
& icacls.exe $Caddyfile /inheritance:r /grant:r ('*' + $userSid + ':F') '*S-1-5-18:F' | Out-Null
if ($LASTEXITCODE -ne 0) {
    throw 'Could not restrict the local Caddyfile ACL.'
}

Write-Host '[PASS] Caddy executable detected.'
Write-Host '[PASS] Loopback-only Caddyfile created under data\auth-local\caddy.'
Write-Host '[PASS] Caddy config ACL restricted to current user and SYSTEM.'
Write-Host ''
Write-Host 'NEXT: In an elevated PowerShell for the same Windows account, run: caddy trust'
Write-Host 'NEXT: In PowerShell window 1:'
Write-Host "`$env:MYSTICOS_VITE_HOST = '127.0.0.1'"
Write-Host "`$env:MYSTICOS_VITE_PORT = '5174'"
Write-Host '  npm run dev'
Write-Host 'NEXT: In PowerShell window 2:'
Write-Host '  caddy run --config .\data\auth-local\caddy\Caddyfile --adapter caddyfile'
Write-Host 'VERIFY: Open https://localhost:5173 and confirm the browser trusts the certificate.'
Write-Host 'SAFETY: Founder Auth and Zalo OAuth remain disabled; this script starts no services and changes no machine trust settings.'
