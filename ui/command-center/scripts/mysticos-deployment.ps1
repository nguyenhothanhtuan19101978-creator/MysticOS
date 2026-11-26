#requires -Version 5.1
[CmdletBinding()]
param(
    [ValidateSet("Doctor", "Diagnose", "Health", "Deploy")]
    [string]$Action = "Doctor"
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$PackagePath = Join-Path $RepoRoot "package.json"
$CaddyfilePath = Join-Path $RepoRoot "data\auth-local\caddy\Caddyfile"
$ExpectedCaddyLines = @(
    "https://localhost:5173 {",
    "bind 127.0.0.1",
    "tls internal",
    "encode zstd gzip",
    "reverse_proxy 127.0.0.1:5174",
    "}"
)

function Write-Check {
    param([string]$Status, [string]$Message)
    $color = switch ($Status) {
        "PASS" { "Green" }
        "WARN" { "Yellow" }
        default { "Red" }
    }
    Write-Host ("[" + $Status + "] " + $Message) -ForegroundColor $color
}

function Get-PortSnapshot {
    param([int]$Port)
    try {
        return @(
            Get-NetTCPConnection -LocalPort $Port -ErrorAction Stop |
                Select-Object LocalAddress, LocalPort, State, OwningProcess
        )
    }
    catch {
        return @()
    }
}

function Invoke-NetstatSnapshot {
    param([int]$Port)
    $netstat = Join-Path $env:SystemRoot "System32\netstat.exe"
    if (-not (Test-Path -LiteralPath $netstat -PathType Leaf)) { return }
    & $netstat -ano -p tcp 2>$null |
        Where-Object { $_ -match (":" + $Port + "\s") } |
        ForEach-Object { Write-Host $_ }
}

if ($Action -eq "Deploy") {
    if ($env:NODE_ENV -eq "production" -or $env:MYSTICOS_ENVIRONMENT -eq "production") {
        Write-Check "FAIL" "Local deployment refuses to run in a production environment."
        exit 1
    }
    Push-Location $RepoRoot
    try {
        & npm.cmd run dev
        $code = $LASTEXITCODE
    }
    finally {
        Pop-Location
    }
    if ($null -eq $code) { $code = 1 }
    exit $code
}

if ($Action -eq "Diagnose") {
    Write-Host "MysticOS deployment diagnostics (read-only)"
    Write-Host ("Timestamp: " + (Get-Date).ToString("o"))
    foreach ($port in @(5173, 5174, 5176, 2019)) {
        Write-Host ("=== TCP PORT " + $port + " ===")
        $rows = @(Get-PortSnapshot -Port $port)
        if ($rows.Count -gt 0) {
            $rows | Format-Table -AutoSize
        }
        else {
            Write-Host "No TCP connection rows returned by Get-NetTCPConnection."
        }
        Invoke-NetstatSnapshot -Port $port
    }
    Write-Host "=== CADDY PROCESSES ==="
    $caddy = @(Get-Process -Name caddy -ErrorAction SilentlyContinue)
    if ($caddy.Count -gt 0) {
        $caddy | Select-Object Id, ProcessName, StartTime, HasExited | Format-Table -AutoSize
    }
    else {
        Write-Host "No caddy.exe process found."
    }
    Write-Host "Diagnostics complete. No process was started or stopped."
    exit 0
}

$failures = 0
$warnings = 0
Write-Host "MysticOS Local Deployment Doctor (read-only)"

if ($env:OS -ne "Windows_NT") {
    Write-Check "FAIL" "Windows is required for the local NTFS ACL and PowerShell workflow."
    $failures++
}
else {
    Write-Check "PASS" "Windows environment detected."
}

$node = Get-Command node.exe -ErrorAction SilentlyContinue
if (-not $node) {
    Write-Check "FAIL" "node.exe is not available on PATH."
    $failures++
}
else {
    $nodeVersion = (& $node.Source --version 2>$null | Select-Object -First 1)
    if ($nodeVersion -match "^v24\.18\.") {
        Write-Check "PASS" ("Node.js " + $nodeVersion)
    }
    else {
        Write-Check "FAIL" ("Expected Node.js 24.18.x; detected " + $nodeVersion)
        $failures++
    }
}

$npm = Get-Command npm.cmd -ErrorAction SilentlyContinue
if (-not $npm) {
    Write-Check "FAIL" "npm.cmd is not available on PATH."
    $failures++
}
else {
    $npmVersion = (& $npm.Source --version 2>$null | Select-Object -First 1)
    if ($npmVersion -match "^11\.16\.") {
        Write-Check "PASS" ("npm " + $npmVersion)
    }
    else {
        Write-Check "FAIL" ("Expected npm 11.16.x; detected " + $npmVersion)
        $failures++
    }
}

if (-not (Test-Path -LiteralPath $PackagePath -PathType Leaf)) {
    Write-Check "FAIL" "package.json is missing."
    $failures++
}
else {
    $package = Get-Content -LiteralPath $PackagePath -Raw | ConvertFrom-Json
    if ($package.packageManager -eq "npm@11.16.0") {
        Write-Check "PASS" "packageManager is pinned to npm@11.16.0."
    }
    else {
        Write-Check "FAIL" "packageManager does not match npm@11.16.0."
        $failures++
    }
}

if (Test-Path -LiteralPath $CaddyfilePath -PathType Leaf) {
    $actual = @(
        Get-Content -LiteralPath $CaddyfilePath |
            ForEach-Object { $_.Trim() } |
            Where-Object { $_ -ne "" }
    )
    $matches = $actual.Count -eq $ExpectedCaddyLines.Count
    if ($matches) {
        for ($i = 0; $i -lt $ExpectedCaddyLines.Count; $i++) {
            if ($actual[$i] -cne $ExpectedCaddyLines[$i]) { $matches = $false; break }
        }
    }
    if ($matches) {
        Write-Check "PASS" "Caddyfile matches the approved localhost TLS to loopback Vite profile."
    }
    else {
        Write-Check "FAIL" "Caddyfile differs from the approved loopback-only profile; it was not modified."
        $failures++
    }
}
else {
    Write-Check "WARN" "Local Caddyfile is not present; local HTTPS setup has not been completed."
    $warnings++
}

$caddyCommand = Get-Command caddy.exe -ErrorAction SilentlyContinue
if ($caddyCommand) {
    Write-Check "PASS" ("Caddy executable found: " + $caddyCommand.Source)
}
else {
    Write-Check "WARN" "caddy.exe is not on PATH. The installed WinGet package directory may need to be added to PATH."
    $warnings++
}

foreach ($port in @(5173, 5174, 5176)) {
    $rows = @(Get-PortSnapshot -Port $port | Where-Object { $_.State -eq "Listen" })
    if ($rows.Count -gt 0) {
        Write-Check "PASS" ("TCP port " + $port + " has a listener (owner PID " + $rows[0].OwningProcess + ").")
    }
    else {
        Write-Check "WARN" ("TCP port " + $port + " has no listener. This is expected before deployment.")
        $warnings++
    }
}

Write-Host ("Summary: " + (8 - $failures - $warnings) + " checks passed, " + $warnings + " warning(s), " + $failures + " failure(s).")
if ($Action -eq "Health") {
    Write-Host "Health action reports current listeners only; it does not start or stop services."
}
if ($failures -gt 0) { exit 1 }
exit 0
