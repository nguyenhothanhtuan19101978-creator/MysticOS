#requires -Version 5.1
[CmdletBinding()]
param(
    [ValidateSet('Check', 'Status', 'Health')]
    [string]$Action = 'Status'
)

$ErrorActionPreference = 'Stop'
$RepoRoot = Split-Path -Parent $PSScriptRoot
$PackagePath = Join-Path $RepoRoot 'package.json'

# Stable service IDs reserved for the MysticOS Windows Operations Manager.
# This phase is deliberately read-only: no service is installed, started,
# stopped, reconfigured, or exposed by these commands.
$ManagedServices = @(
    [pscustomobject]@{ Id = 'MysticOS-Caddy'; Purpose = 'HTTPS edge proxy' },
    [pscustomobject]@{ Id = 'MysticOS-FounderAuth'; Purpose = 'Founder Auth API' },
    [pscustomobject]@{ Id = 'MysticOS-ZaloAuth'; Purpose = 'Optional Zalo Auth API' },
    [pscustomobject]@{ Id = 'MysticOS-RealityVerifier'; Purpose = 'Reality Proof verifier' },
    [pscustomobject]@{ Id = 'MysticOS-CouncilBridge'; Purpose = 'Reality Proof Council bridge' },
    [pscustomobject]@{ Id = 'MysticOS-ExcelEncryption'; Purpose = 'Excel encryption API' },
    [pscustomobject]@{ Id = 'MysticOS-ExcelCsdl'; Purpose = 'Excel CSDL API' }
)

function Write-Blocked([string]$Message) {
    Write-Host ('[BLOCKED] ' + $Message) -ForegroundColor Yellow
}

function Get-ManagedServiceState {
    foreach ($Definition in $ManagedServices) {
        $Service = Get-Service -Name $Definition.Id -ErrorAction SilentlyContinue
        if ($null -eq $Service) {
            [pscustomobject]@{
                Id = $Definition.Id
                Purpose = $Definition.Purpose
                State = 'NOT_INSTALLED'
                StartType = 'N/A'
            }
            continue
        }

        $CimService = Get-CimInstance -ClassName Win32_Service -Filter ("Name='" + $Definition.Id + "'") -ErrorAction SilentlyContinue
        $StartType = if ($null -ne $CimService) { [string]$CimService.StartMode } else { 'UNKNOWN' }
        [pscustomobject]@{
            Id = $Definition.Id
            Purpose = $Definition.Purpose
            State = [string]$Service.Status
            StartType = $StartType
        }
    }
}

function Invoke-ReadOnlyCheck {
    $Failures = 0

    if ($env:OS -ne 'Windows_NT') {
        Write-Blocked 'Windows is required. No system changes were made.'
        return 1
    }

    $OperatingSystem = Get-CimInstance -ClassName Win32_OperatingSystem
    $BuildNumber = 0
    if (-not [int]::TryParse([string]$OperatingSystem.BuildNumber, [ref]$BuildNumber) -or $BuildNumber -lt 22000) {
        Write-Blocked 'Windows 11 (build 22000 or newer) is required for this deployment profile.'
        $Failures++
    }
    else {
        Write-Host ('[PASS] Windows 11 detected (build ' + $BuildNumber + ').')
    }

    if (-not (Test-Path -LiteralPath $PackagePath -PathType Leaf)) {
        Write-Blocked 'Command Center package.json is missing.'
        return 1
    }

    try {
        $Package = Get-Content -LiteralPath $PackagePath -Raw | ConvertFrom-Json
    }
    catch {
        Write-Blocked 'Command Center package.json is invalid JSON.'
        return 1
    }

    if ($Package.packageManager -ne 'npm@11.16.0') {
        Write-Blocked 'package.json must pin npm@11.16.0.'
        $Failures++
    }
    else {
        Write-Host '[PASS] Repository package manager pin is npm@11.16.0.'
    }

    $NodeCommand = Get-Command node.exe -ErrorAction SilentlyContinue
    if ($null -eq $NodeCommand) {
        Write-Blocked 'node.exe was not found in PATH.'
        $Failures++
    }
    else {
        # Capture the native process exit code immediately after invocation.
        # Piping through Select-Object first can overwrite $LASTEXITCODE in Windows PowerShell.
        $NodeVersionOutput = & node.exe --version 2>$null
        $NodeExitCode = $LASTEXITCODE
        $NodeVersion = @($NodeVersionOutput | Select-Object -First 1)[0]
        if ($NodeExitCode -ne 0 -or [string]$NodeVersion -notmatch '^v24\.18\.') {
            Write-Blocked 'Node.js 24.18.x is required by this repository.'
            $Failures++
        }
        else {
            Write-Host ('[PASS] Node.js ' + $NodeVersion + '.')
        }
    }

    $NpmCommand = Get-Command npm.cmd -ErrorAction SilentlyContinue
    if ($null -eq $NpmCommand) {
        Write-Blocked 'npm.cmd was not found in PATH.'
        $Failures++
    }
    else {
        # Capture the native process exit code before applying any output filtering.
        $NpmVersionOutput = & npm.cmd --version 2>$null
        $NpmExitCode = $LASTEXITCODE
        $NpmVersion = @($NpmVersionOutput | Select-Object -First 1)[0]
        if ($NpmExitCode -ne 0 -or [string]$NpmVersion -notmatch '^11\.16\.') {
            Write-Blocked 'npm 11.16.x is required by this repository.'
            $Failures++
        }
        else {
            Write-Host ('[PASS] npm ' + $NpmVersion + '.')
        }
    }

    $RepoDrive = [System.IO.Path]::GetPathRoot($RepoRoot)
    if ($RepoRoot.StartsWith('\\')) {
        Write-Blocked 'The repository must reside on a local Windows volume, not a UNC/network path.'
        $Failures++
    }
    elseif ($RepoDrive) {
        Write-Host '[PASS] Repository path is not a UNC/network path.'
    }

    if ($env:MYSTICOS_ENVIRONMENT -eq 'production' -or $env:NODE_ENV -eq 'production') {
        Write-Blocked 'This staging preflight does not install or manage production services.'
        $Failures++
    }

    if ($Failures -gt 0) {
        Write-Host ('[BLOCKED] Read-only preflight found ' + $Failures + ' issue(s).')
        return 1
    }

    Write-Host '[PASS] Read-only Windows Operations Manager preflight completed.'
    Write-Host '[INFO] This phase validates the host only. It does not install or start services.'
    return 0
}

function Invoke-Status {
    Write-Host ''
    Write-Host 'MysticOS Windows Operations Manager — STATUS (READ ONLY)' -ForegroundColor Cyan
    Write-Host ('Host: ' + $env:COMPUTERNAME)
    Write-Host ('Repository: ' + $RepoRoot)
    Write-Host ''

    $States = @(Get-ManagedServiceState)
    foreach ($Item in $States) {
        $Color = if ($Item.State -eq 'Running') { 'Green' } elseif ($Item.State -eq 'NOT_INSTALLED') { 'DarkGray' } else { 'Yellow' }
        Write-Host ('[{0}] {1} — {2} (start: {3})' -f $Item.State, $Item.Id, $Item.Purpose, $Item.StartType) -ForegroundColor $Color
    }

    $Installed = @($States | Where-Object { $_.State -ne 'NOT_INSTALLED' }).Count
    Write-Host ''
    Write-Host ('[INFO] ' + $Installed + ' of ' + $ManagedServices.Count + ' reserved MysticOS service IDs are installed.')
    Write-Host '[INFO] Status inspection does not reveal executable paths, command lines, environment variables, or secret values.'
    Write-Host '[INFO] No service state or network configuration was changed.'
}

function Invoke-Health {
    Write-Host ''
    Write-Host 'MysticOS Windows Operations Manager — HEALTH (READ ONLY)' -ForegroundColor Cyan
    $States = @(Get-ManagedServiceState)
    $Installed = @($States | Where-Object { $_.State -ne 'NOT_INSTALLED' })
    $Running = @($Installed | Where-Object { $_.State -eq 'Running' })

    if ($Installed.Count -eq 0) {
        Write-Blocked 'No MysticOS production service adapters are installed. This repository is still in the staging/control-plane phase.'
        Write-Host '[INFO] The current local Caddy-to-Vite profile is development-only and is not adopted as a production service.'
        return 2
    }

    foreach ($Item in $Installed) {
        $Label = if ($Item.State -eq 'Running') { 'PASS' } else { 'BLOCKED' }
        Write-Host ('[{0}] {1}: {2}' -f $Label, $Item.Id, $Item.State)
    }

    if ($Running.Count -ne $Installed.Count) {
        Write-Blocked 'One or more installed MysticOS services are not running.'
        return 2
    }

    Write-Host '[INFO] SCM reports all installed MysticOS services as Running.'
    Write-Host '[INFO] Application-level health is not inferred from SCM state; service-specific health probes are not yet registered.'
    return 2
}

switch ($Action) {
    'Check' {
        $ExitCode = Invoke-ReadOnlyCheck
        exit $ExitCode
    }
    'Status' {
        Invoke-Status
        exit 0
    }
    'Health' {
        $ExitCode = Invoke-Health
        exit $ExitCode
    }
}
