#requires -Version 5.1
[CmdletBinding()]
param(
    [switch]$RunDev
)

$ErrorActionPreference = "Stop"

$RepoRoot = Split-Path -Parent $PSScriptRoot
$ConfigPath = Join-Path $RepoRoot ".env.mysticos-auth.ps1"
$CaddyfilePath = Join-Path $RepoRoot "data\auth-local\caddy\Caddyfile"
$Origin = "https://localhost:5173"
$CaddyPort = 5173
$VitePort = 5174

function Stop-LocalAuth {
    param([Parameter(Mandatory = $true)][string]$Message)

    Write-Host ("[BLOCKED] " + $Message) -ForegroundColor Yellow
    exit 1
}

function Get-LoopbackListener {
    param([Parameter(Mandatory = $true)][int]$Port)

    # Prefer the Windows networking cmdlet, but do not let CIM provider
    # inconsistencies hide a listener that netstat can independently verify.
    try {
        # Query by port first, then filter the returned rows locally. This avoids
        # relying on the CIM provider's combined LocalAddress/State filter.
        $Listeners = @(
            Get-NetTCPConnection -LocalPort $Port -ErrorAction Stop |
                Where-Object {
                    $_.State.ToString() -eq "Listen" -and
                    $_.LocalAddress -eq "127.0.0.1"
                } |
                Select-Object LocalAddress, LocalPort, State, OwningProcess
        )
        if ($Listeners.Count -gt 0) {
            return $Listeners
        }
    }
    catch {
        # Fall through to the built-in netstat parser.
    }

    $NetstatPath = Join-Path $env:SystemRoot "System32\netstat.exe"
    if (-not (Test-Path -LiteralPath $NetstatPath -PathType Leaf)) {
        return @()
    }

    $ListenerRows = @(
        & $NetstatPath -ano -p tcp 2>$null |
            ForEach-Object {
                $ParsedRow = [regex]::Match($_, "^\s*TCP\s+(\S+)\s+(\S+)\s+LISTENING\s+(\d+)\s*$")
                if ($ParsedRow.Success) {
                    $LocalEndpoint = $ParsedRow.Groups[1].Value
                    if ($LocalEndpoint -ceq ("127.0.0.1:" + $Port)) {
                        [pscustomobject]@{
                            LocalAddress  = "127.0.0.1"
                            LocalPort     = $Port
                            State         = "Listen"
                            OwningProcess = [int]$ParsedRow.Groups[3].Value
                        }
                    }
                }
            }
    )
    return $ListenerRows
}

# Verify that the local TCP endpoint accepts a connection without depending on
# transient TCP state labels reported by the Windows networking providers.
function Test-LoopbackTcpConnection {
    param(
        [Parameter(Mandatory = $true)][int]$Port,
        [int]$TimeoutMilliseconds = 500
    )

    $Client = New-Object System.Net.Sockets.TcpClient
    $ConnectResult = $null
    try {
        $ConnectResult = $Client.BeginConnect([System.Net.IPAddress]::Parse("127.0.0.1"), $Port, $null, $null)
        if (-not $ConnectResult.AsyncWaitHandle.WaitOne($TimeoutMilliseconds, $false)) {
            return $false
        }
        $Client.EndConnect($ConnectResult)
        return $Client.Connected
    }
    catch {
        return $false
    }
    finally {
        if ($ConnectResult -and $ConnectResult.AsyncWaitHandle) {
            $ConnectResult.AsyncWaitHandle.Close()
        }
        $Client.Close()
    }
}

# During Windows TCP state transitions, the owning process can briefly appear
# with a blank, Closed, or FinWait state instead of Listen. Retain PID evidence
# for the exact loopback endpoint before using the TCP probe as readiness proof.
function Get-LoopbackProcessEndpoint {
    param(
        [Parameter(Mandatory = $true)][int]$Port,
        [Parameter(Mandatory = $true)][int]$ProcessId
    )

    try {
        return @(
            Get-NetTCPConnection -LocalPort $Port -ErrorAction Stop |
                Where-Object {
                    $_.LocalAddress -eq "127.0.0.1" -and
                    [int]$_.OwningProcess -eq $ProcessId
                } |
                Select-Object LocalAddress, LocalPort, State, OwningProcess
        )
    }
    catch {
        return @()
    }
}

# Reuse only a Caddy process whose --config argument resolves to the exact
# MysticOS-approved Caddyfile, not merely a file with the same basename.
function Test-ApprovedCaddyProcess {
    param([Parameter()][object]$Process)

    if (-not $Process -or $Process.Name -cne "caddy.exe" -or -not $Process.CommandLine) {
        return $false
    }

    $ExpectedConfigPath = [System.IO.Path]::GetFullPath($CaddyfilePath)
    $ConfigPattern = '(?i)(?:^|\s)--config\s+"?' + [regex]::Escape($ExpectedConfigPath) + '"?(?=\s|$)'
    return (
        $Process.CommandLine -match '(?i)\bcaddy\.exe"?\s+run\b' -and
        $Process.CommandLine -match $ConfigPattern
    )
}

if ($env:NODE_ENV -eq "production" -or $env:MYSTICOS_ENVIRONMENT -eq "production") {
    Stop-LocalAuth "MysticOS local Auth check refuses to run in production."
}
if ($env:OS -ne "Windows_NT") {
    Stop-LocalAuth "MysticOS local Auth check requires Windows PowerShell with NTFS ACL support."
}
if (-not (Test-Path -LiteralPath $ConfigPath -PathType Leaf)) {
    Stop-LocalAuth "Local Auth config is missing. Run npm run mysticos:auth:setup -- -ConfirmLocal first."
}
if (-not (Test-Path -LiteralPath $CaddyfilePath -PathType Leaf)) {
    Stop-LocalAuth "Local Caddyfile is missing. Run npm run mysticos:https:setup and complete local HTTPS setup first."
}

# Accept only the exact loopback Caddy profile generated by MysticOS.
# Do not infer proxy trust from an arbitrary local process or edited proxy config.
$ExpectedCaddyLines = @(
    "https://localhost:5173 {",
    "bind 127.0.0.1",
    "tls internal",
    "encode zstd gzip",
    "reverse_proxy 127.0.0.1:5174",
    "}"
)
$ActualCaddyLines = @(
    Get-Content -LiteralPath $CaddyfilePath |
        ForEach-Object { $_.Trim() } |
        Where-Object { $_ -ne "" }
)
if ($ActualCaddyLines.Count -ne $ExpectedCaddyLines.Count) {
    Stop-LocalAuth "Caddyfile differs from the approved loopback-only MysticOS HTTPS profile."
}
for ($Index = 0; $Index -lt $ExpectedCaddyLines.Count; $Index++) {
    if ($ActualCaddyLines[$Index] -cne $ExpectedCaddyLines[$Index]) {
        Stop-LocalAuth "Caddyfile differs from the approved loopback-only MysticOS HTTPS profile."
    }
}
Write-Host "[PASS] Caddyfile matches the approved localhost TLS to loopback Vite profile."

$CaddyListeners = Get-LoopbackListener -Port $CaddyPort
$ExistingCaddyProcess = $null
if ($CaddyListeners.Count -gt 0) {
    $ExistingCaddyProcess = Get-CimInstance Win32_Process -Filter ("ProcessId = " + [int]$CaddyListeners[0].OwningProcess)
}
else {
    # Windows may omit a healthy Caddy endpoint from listener-state enumeration.
    # Correlate the known Caddy command line, process endpoint evidence, and a
    # real loopback TCP connection before accepting the fallback.
    $CaddyCandidates = @(
        Get-CimInstance Win32_Process -Filter "Name = 'caddy.exe'" |
            Where-Object { Test-ApprovedCaddyProcess -Process $_ }
    )
    foreach ($Candidate in $CaddyCandidates) {
        $EndpointRows = @(Get-LoopbackProcessEndpoint -Port $CaddyPort -ProcessId ([int]$Candidate.ProcessId))
        $TcpReady = Test-LoopbackTcpConnection -Port $CaddyPort
        if ($TcpReady) {
            if ($EndpointRows.Count -gt 0) {
                Write-Host "[INFO] Caddy endpoint ownership corroborated by Windows TCP endpoint rows."
            }
            $ExistingCaddyProcess = $Candidate
            $CaddyListeners = @([pscustomobject]@{
                LocalAddress = "127.0.0.1"; LocalPort = $CaddyPort
                State = "VerifiedByProcessAndTcp"; OwningProcess = [int]$Candidate.ProcessId
            })
            Write-Host "[INFO] Caddy readiness verified through process endpoint/TCP fallback."
            break
        }
    }
}
if ($CaddyListeners.Count -lt 1) {
    if (-not $RunDev.IsPresent) {
        Stop-LocalAuth "Caddy is not listening on 127.0.0.1:5173. Start MysticOS with npm run dev or start the approved Caddy profile."
    }
    Write-Host "[INFO] Caddy is not running; bootstrap will start the approved loopback ingress."
}
else {
    if (-not $ExistingCaddyProcess -or -not (Test-ApprovedCaddyProcess -Process $ExistingCaddyProcess)) {
        Stop-LocalAuth "Port 5173 is not owned by the expected Caddy process. Refusing to trust an unknown listener."
    }
    Write-Host "[PASS] Caddy is listening on loopback port 5173."
}

if (-not $RunDev.IsPresent) {
    $ViteListeners = Get-LoopbackListener -Port $VitePort
    if ($ViteListeners.Count -lt 1) {
        # Vite can also be hidden by transient Windows TCP state reporting.
        $ViteCandidates = @(
            Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" |
                Where-Object { $_.Name -ceq "node.exe" -and $_.CommandLine -match "vite\.js" }
        )
        foreach ($Candidate in $ViteCandidates) {
            $EndpointRows = @(Get-LoopbackProcessEndpoint -Port $VitePort -ProcessId ([int]$Candidate.ProcessId))
            $TcpReady = Test-LoopbackTcpConnection -Port $VitePort
            if ($TcpReady) {
                if ($EndpointRows.Count -gt 0) {
                    Write-Host "[INFO] Vite endpoint ownership corroborated by Windows TCP endpoint rows."
                }
                $ViteListeners = @([pscustomobject]@{
                    LocalAddress = "127.0.0.1"; LocalPort = $VitePort
                    State = "VerifiedByProcessAndTcp"; OwningProcess = [int]$Candidate.ProcessId
                })
                break
            }
        }
    }
    if ($ViteListeners.Count -lt 1) {
        Stop-LocalAuth "Vite is not listening on 127.0.0.1:5174. Start the existing MysticOS dev window first."
    }
    Write-Host "[PASS] Vite is listening on loopback port 5174."

    # Validate HTTPS when the existing Vite server is already running.
    try {
        $HttpsResponse = Invoke-WebRequest -Uri $Origin -UseBasicParsing -TimeoutSec 10
        if ([int]$HttpsResponse.StatusCode -lt 200 -or [int]$HttpsResponse.StatusCode -ge 400) {
            throw "Unexpected HTTP status"
        }
    }
    catch {
        Stop-LocalAuth "HTTPS probe failed. Confirm browser trust and the Caddy reverse-proxy route before continuing."
    }
    Write-Host "[PASS] HTTPS origin responds with a trusted certificate."
}
if ($RunDev.IsPresent) {
    Write-Host "[INFO] Unified bootstrap owns Vite and Caddy lifecycle."
}

# Load the local-only Auth settings into this PowerShell process.
. $ConfigPath

$PathSetter = Get-Command Set-MysticOSFounderProvisioningPaths -CommandType Function -ErrorAction SilentlyContinue
$Activator = Get-Command Enable-MysticOSFounderAuthLocal -CommandType Function -ErrorAction SilentlyContinue
if (-not $PathSetter -or -not $Activator) {
    Stop-LocalAuth "Local Auth config is missing the supported path or activation function. Run the documented Auth config repair."
}

# Resolve existing paths and keys. No credentials or keys are printed.
Set-MysticOSFounderProvisioningPaths
Enable-MysticOSFounderAuthLocal -AllowedOrigin $Origin

$RequiredAbsolutePaths = @(
    $env:MYSTICOS_FOUNDER_CREDENTIAL_FILE,
    $env:MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH,
    $env:MYSTICOS_FOUNDER_AUTH_SESSION_DB_PATH,
    $env:MYSTICOS_FOUNDER_STEP_UP_NONCE_DB_PATH
)
$CurrentUserSid = [Security.Principal.WindowsIdentity]::GetCurrent().User.Value
$AllowedAclSids = @($CurrentUserSid, "S-1-5-18")

function Assert-PrivateLocalAcl {
    param(
        [Parameter(Mandatory = $true)][string]$Path,
        [Parameter(Mandatory = $true)][string]$Label
    )

    if (-not (Test-Path -LiteralPath $Path)) {
        Stop-LocalAuth ($Label + " is missing. Refusing to infer or create storage.")
    }

    try {
        $Acl = Get-Acl -LiteralPath $Path -ErrorAction Stop
        $FullControlSids = @{}
        foreach ($Rule in $Acl.Access) {
            $RuleSid = $Rule.IdentityReference.Translate([Security.Principal.SecurityIdentifier]).Value
            if ($AllowedAclSids -notcontains $RuleSid -or $Rule.AccessControlType -ne [Security.AccessControl.AccessControlType]::Allow) {
                Stop-LocalAuth ($Label + " has an unexpected NTFS principal or deny rule. Restrict it to the current user and SYSTEM.")
            }
            if (($Rule.FileSystemRights -band [Security.AccessControl.FileSystemRights]::FullControl) -eq [Security.AccessControl.FileSystemRights]::FullControl) {
                $FullControlSids[$RuleSid] = $true
            }
        }
        foreach ($AllowedSid in $AllowedAclSids) {
            if (-not $FullControlSids.ContainsKey($AllowedSid)) {
                Stop-LocalAuth ($Label + " must grant FullControl to the current user and SYSTEM.")
            }
        }
    }
    catch {
        if ($_.Exception.Message -like "[BLOCKED]*") {
            throw
        }
        Stop-LocalAuth ($Label + " NTFS ACL could not be verified safely.")
    }
}

$AclTargets = @(
    @{ Path = (Join-Path $RepoRoot "data\auth-local"); Label = "Auth data directory" },
    @{ Path = (Join-Path $RepoRoot "data\auth-local\founder-credential"); Label = "Founder credential directory" },
    @{ Path = (Join-Path $RepoRoot "data\auth-local\founder-registry"); Label = "Founder registry directory" },
    @{ Path = (Join-Path $RepoRoot "data\auth-local\founder-sessions"); Label = "Founder sessions directory" },
    @{ Path = (Join-Path $RepoRoot "data\auth-local\founder-nonces"); Label = "Founder nonces directory" },
    @{ Path = $ConfigPath; Label = "Local Auth config file" },
    @{ Path = $env:MYSTICOS_FOUNDER_CREDENTIAL_FILE; Label = "Founder credential file" },
    @{ Path = $env:MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH; Label = "Founder identity registry file" }
)
foreach ($Target in $AclTargets) {
    Assert-PrivateLocalAcl -Path $Target.Path -Label $Target.Label
}
if (Test-Path -LiteralPath $env:MYSTICOS_FOUNDER_AUTH_SESSION_DB_PATH -PathType Leaf) {
    Assert-PrivateLocalAcl -Path $env:MYSTICOS_FOUNDER_AUTH_SESSION_DB_PATH -Label "Founder session database file"
}
if (Test-Path -LiteralPath $env:MYSTICOS_FOUNDER_STEP_UP_NONCE_DB_PATH -PathType Leaf) {
    Assert-PrivateLocalAcl -Path $env:MYSTICOS_FOUNDER_STEP_UP_NONCE_DB_PATH -Label "Founder nonce database file"
}
Write-Host "[PASS] NTFS ACLs verified for Auth config, credential, registry, session, and nonce storage."

if ($RequiredAbsolutePaths | Where-Object { -not $_ -or -not [System.IO.Path]::IsPathRooted($_) }) {
    Stop-LocalAuth "One or more local Founder storage paths did not resolve to absolute paths."
}
Write-Host "[PASS] Founder credential, identity, session, nonce, and step-up environment resolved."
Write-Host "[INFO] Running read-only preflight in this same process so its environment is inherited."
Write-Host "[INFO] This does not create databases, provision a Founder, start services, or enable Zalo OAuth."

Push-Location $RepoRoot
try {
    & npm.cmd run founder:auth:check
    $PreflightExitCode = $LASTEXITCODE
}
finally {
    Pop-Location
}

if ($null -eq $PreflightExitCode) {
    Stop-LocalAuth "Founder Auth preflight did not return an exit code."
}
if ($PreflightExitCode -ne 0) {
    exit $PreflightExitCode
}

if ($RunDev.IsPresent) {
    $env:MYSTICOS_VITE_HOST = "127.0.0.1"
    $env:MYSTICOS_VITE_PORT = [string]$VitePort
    $env:MYSTICOS_CADDY_PORT = [string]$CaddyPort
    Write-Host "[INFO] Launching the unified bootstrap; it owns Caddy startup, reuse, and shutdown."
    Push-Location $RepoRoot
    try {
        & node .\tools\environment-bootstrap\bootstrap.mjs
        $DevExitCode = $LASTEXITCODE
    }
    finally {
        Pop-Location
    }
    if ($null -eq $DevExitCode) { $DevExitCode = 1 }
    exit $DevExitCode
}

exit $PreflightExitCode
