#requires -Version 5.1
[CmdletBinding()]
param(
    [ValidateSet('Check', 'Status', 'Health', 'Inventory', 'NodeInventory', 'ProbeLoopbackHealth', 'HealthSweep', 'Monitor')]
    [string]$Action = 'Status',

    # Required explicitly for ProbeLoopbackHealth; no implicit port or timeout.
    [int]$ProbePort = 0,
    [int]$ProbeTimeoutMs = 0,

    # Required explicitly for the continuous Monitor action.
    [int]$MonitorIntervalSeconds = 0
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


function Invoke-ReadOnlyInventory {
    Write-Host ''
    Write-Host 'MysticOS Windows Operations Manager — INVENTORY (READ ONLY)' -ForegroundColor Cyan
    Write-Host '[INFO] Reads SCM metadata, process IDs/names and TCP listeners owned by managed service PIDs.'
    Write-Host '[INFO] Does not read command lines, executable paths, environment variables, credentials or file contents.'
    Write-Host '[INFO] Listener inventory is observational; it does not connect to any listener.'
    Write-Host ''

    $NetTcpCommand = Get-Command Get-NetTCPConnection -ErrorAction SilentlyContinue
    foreach ($Definition in $ManagedServices) {
        $CimService = $null
        try {
            $CimService = Get-CimInstance -ClassName Win32_Service -Filter ("Name='" + $Definition.Id + "'") -ErrorAction Stop
        }
        catch {
            Write-Host ('[SCM_UNKNOWN] ' + $Definition.Id + ': SCM metadata query failed.')
            continue
        }

        if ($null -eq $CimService) {
            Write-Host ('[NOT_INSTALLED] ' + $Definition.Id)
            continue
        }

        $ServiceState = [string]$CimService.State
        $ProcessId = 0
        if (-not [int]::TryParse([string]$CimService.ProcessId, [ref]$ProcessId)) {
            $ProcessId = 0
        }
        Write-Host ('[SCM] {0}: state={1}; startMode={2}' -f $Definition.Id, $ServiceState, [string]$CimService.StartMode)

        if ($ProcessId -le 0) {
            if ($ServiceState -eq 'Running') {
                Write-Host ('[PROCESS_UNKNOWN] ' + $Definition.Id + ': SCM reports Running but supplied no usable PID.')
            }
            else {
                Write-Host ('[NO_PROCESS] ' + $Definition.Id + ': no service PID is reported by SCM.')
            }
            continue
        }

        try {
            $Process = Get-Process -Id $ProcessId -ErrorAction Stop
            Write-Host ('[PROCESS_PRESENT] {0}: pid={1}; name={2}' -f $Definition.Id, $ProcessId, $Process.ProcessName)
        }
        catch {
            Write-Host ('[PROCESS_UNKNOWN] {0}: PID {1} could not be inspected.' -f $Definition.Id, $ProcessId)
            continue
        }

        if ($null -eq $NetTcpCommand) {
            Write-Host ('[LISTENER_UNSUPPORTED] ' + $Definition.Id + ': Get-NetTCPConnection is unavailable.')
            continue
        }

        try {
            $Connections = @(Get-NetTCPConnection -State Listen -OwningProcess $ProcessId -ErrorAction Stop)
        }
        catch {
            Write-Host ('[LISTENER_UNKNOWN] {0}: local TCP listener query failed.' -f $Definition.Id)
            continue
        }

        if ($Connections.Count -eq 0) {
            Write-Host ('[NO_LISTENER_OBSERVED] ' + $Definition.Id + ': no TCP listener was reported for this PID.')
            continue
        }

        foreach ($Connection in $Connections) {
            $Address = [string]$Connection.LocalAddress
            $Port = [int]$Connection.LocalPort
            $Scope = 'NON_LOOPBACK_OR_UNCLASSIFIED'
            try {
                $ParsedAddress = [System.Net.IPAddress]::Parse($Address)
                if ([System.Net.IPAddress]::IsLoopback($ParsedAddress)) {
                    $Scope = 'LOOPBACK'
                }
                elseif ($Address -eq '0.0.0.0' -or $Address -eq '::') {
                    $Scope = 'WILDCARD'
                }
            }
            catch {
                $Scope = 'UNCLASSIFIED'
            }
            Write-Host ('[LISTENER] {0}: pid={1}; address={2}; port={3}; scope={4}' -f $Definition.Id, $ProcessId, $Address, $Port, $Scope)
        }
    }

    Write-Host ''
    Write-Host '[INFO] SCM state, process presence and listener presence are separate observations.'
    Write-Host '[INFO] No HTTP health probes were sent; no service or network configuration was changed.'
}


function Invoke-ReadOnlyNodeProcessInventory {
    Write-Host ''
    Write-Host 'MysticOS Windows Operations Manager — NODE PROCESS INVENTORY (READ ONLY)' -ForegroundColor Cyan
    Write-Host '[INFO] Reports node.exe process IDs/names and their TCP LISTEN endpoints only.'
    Write-Host '[INFO] Does not inspect command lines, executable paths, process environment, parent process, credentials or file contents.'
    Write-Host '[INFO] A node.exe process is not attributed to any MysticOS service without independent evidence.'
    Write-Host ''

    $NodeProcesses = @(Get-Process -Name 'node' -ErrorAction SilentlyContinue | Sort-Object -Property Id)
    if ($NodeProcesses.Count -eq 0) {
        Write-Host '[NO_NODE_PROCESS] No node.exe process was returned by the local process inventory.'
        Write-Host '[INFO] This is a point-in-time observation, not proof that no application can start later.'
        return
    }

    $NetTcpCommand = Get-Command Get-NetTCPConnection -ErrorAction SilentlyContinue
    $AllListeners = @()
    $ListenerQueryFailed = $false
    if ($null -eq $NetTcpCommand) {
        $ListenerQueryFailed = $true
    }
    else {
        try {
            # Query the LISTEN table once, then filter locally. The OwningProcess
            # CIM filter can raise CmdletizationQuery_NotFound on some hosts.
            $AllListeners = @(Get-NetTCPConnection -State Listen -ErrorAction Stop)
        }
        catch {
            $ListenerQueryFailed = $true
            $ErrorType = $_.Exception.GetType().FullName
            $ErrorId = $_.FullyQualifiedErrorId
            Write-Host ('[LISTENER_TABLE_UNKNOWN] errorType={0}; errorId={1}' -f $ErrorType, $ErrorId)
        }
    }

    foreach ($Process in $NodeProcesses) {
        Write-Host ('[NODE_PROCESS_PRESENT] pid={0}; name={1}' -f $Process.Id, $Process.ProcessName)
        if ($ListenerQueryFailed) {
            Write-Host ('[LISTENER_UNKNOWN] pid={0}; system TCP LISTEN table could not be queried.' -f $Process.Id)
            continue
        }

        $Connections = @($AllListeners | Where-Object { [int]$_.OwningProcess -eq [int]$Process.Id })
        if ($Connections.Count -eq 0) {
            Write-Host ('[NO_LISTENER_OBSERVED] pid={0}; no TCP LISTEN endpoint was reported.' -f $Process.Id)
            continue
        }

        foreach ($Connection in $Connections) {
            $Address = [string]$Connection.LocalAddress
            $Port = [int]$Connection.LocalPort
            $Scope = 'NON_LOOPBACK_OR_UNCLASSIFIED'
            try {
                $ParsedAddress = [System.Net.IPAddress]::Parse($Address)
                if ([System.Net.IPAddress]::IsLoopback($ParsedAddress)) {
                    $Scope = 'LOOPBACK'
                }
                elseif ($Address -eq '0.0.0.0' -or $Address -eq '::') {
                    $Scope = 'WILDCARD'
                }
            }
            catch {
                $Scope = 'UNCLASSIFIED'
            }
            Write-Host ('[NODE_LISTENER] pid={0}; address={1}; port={2}; scope={3}; attribution=UNKNOWN' -f $Process.Id, $Address, $Port, $Scope)
        }
    }

    Write-Host ''
    Write-Host '[INFO] Node process and listener observations do not establish application identity, health or authority.'
    Write-Host '[INFO] No process was started, stopped, signaled or modified; no listener was contacted.'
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



function Invoke-LoopbackHealthRequest([string]$Path, [int]$Port, [int]$TimeoutMs) {
    $Uri = 'http://127.0.0.1:{0}{1}' -f $Port, $Path
    $Request = [System.Net.HttpWebRequest]::Create($Uri)
    $Request.Method = 'GET'
    $Request.AllowAutoRedirect = $false
    $Request.Proxy = $null
    $Request.Timeout = $TimeoutMs
    $Request.ReadWriteTimeout = $TimeoutMs
    $Request.KeepAlive = $false

    $Response = $null
    try {
        try {
            $Response = [System.Net.HttpWebResponse]$Request.GetResponse()
        }
        catch [System.Net.WebException] {
            if ($null -eq $_.Exception.Response) {
                throw
            }
            $Response = [System.Net.HttpWebResponse]$_.Exception.Response
        }

        $BodyBytes = New-Object 'System.Collections.Generic.List[byte]'
        $Stream = $Response.GetResponseStream()
        if ($null -ne $Stream) {
            try {
                [byte[]]$Buffer = New-Object byte[] 257
                while ($BodyBytes.Count -lt 257) {
                    $Remaining = 257 - $BodyBytes.Count
                    $Read = $Stream.Read($Buffer, 0, $Remaining)
                    if ($Read -le 0) { break }
                    for ($Index = 0; $Index -lt $Read; $Index++) {
                        [void]$BodyBytes.Add($Buffer[$Index])
                    }
                }
            }
            finally {
                $Stream.Dispose()
            }
        }

        $BodyLength = $BodyBytes.Count
        $Oversized = $BodyLength -gt 256
        $Body = if ($Oversized) {
            ''
        }
        elseif ($BodyLength -gt 0) {
            [System.Text.Encoding]::UTF8.GetString($BodyBytes.ToArray())
        }
        else {
            ''
        }

        return [pscustomobject]@{
            StatusCode = [int]$Response.StatusCode
            ContentType = [string]$Response.ContentType
            CacheControl = [string]$Response.Headers['Cache-Control']
            Body = $Body
            Oversized = $Oversized
        }
    }
    finally {
        if ($null -ne $Response) {
            $Response.Close()
        }
    }
}


function Invoke-ProbeLoopbackHealth {
    Write-Host ''
    Write-Host 'MysticOS Windows Operations Manager — LOOPBACK HEALTH PROBE (READ ONLY)' -ForegroundColor Cyan

    if ($ProbePort -lt 1 -or $ProbePort -gt 65535) {
        Write-Blocked 'Pass an explicit -ProbePort between 1 and 65535.'
        return 2
    }
    if ($ProbeTimeoutMs -lt 1 -or $ProbeTimeoutMs -gt 60000) {
        Write-Blocked 'Pass an explicit -ProbeTimeoutMs between 1 and 60000.'
        return 2
    }

    Write-Host ('[INFO] Target: http://127.0.0.1:{0}; timeout per request: {1} ms.' -f $ProbePort, $ProbeTimeoutMs)
    Write-Host '[INFO] Sends only unauthenticated GET requests to /_ops/live and /_ops/ready.'
    Write-Host '[INFO] Redirects and system proxy use are disabled; response bodies are capped at 256 bytes.'
    Write-Host '[INFO] This verifies the local health contract only; it does not identify the owning process or grant authority.'
    Write-Host ''

    $Failures = 0
    $NotReady = $false
    foreach ($Probe in @(
        [pscustomobject]@{ Path = '/_ops/live'; ExpectedStatus = 200; ExpectedBody = '{"status":"live"}'; Label = 'LIVE' },
        [pscustomobject]@{ Path = '/_ops/ready'; ExpectedStatus = 200; ExpectedBody = '{"status":"ready"}'; Label = 'READY' }
    )) {
        try {
            $Result = Invoke-LoopbackHealthRequest -Path $Probe.Path -Port $ProbePort -TimeoutMs $ProbeTimeoutMs
        }
        catch {
            $ErrorType = $_.Exception.GetType().FullName
            $ErrorStatus = if ($_.Exception -is [System.Net.WebException]) { [string]$_.Exception.Status } else { 'N/A' }
            Write-Host ('[PROBE_FAILED] {0}; errorType={1}; webStatus={2}' -f $Probe.Label, $ErrorType, $ErrorStatus)
            $Failures++
            continue
        }

        $BodyMatches = $Result.Body -ceq $Probe.ExpectedBody
        $HeadersMatch = $Result.ContentType -ceq 'application/json; charset=utf-8' -and
            $Result.CacheControl -match '(?i)(^|,)\s*no-store\s*(,|$)'
        $StatusMatches = $Result.StatusCode -eq $Probe.ExpectedStatus

        if ($Result.Oversized) {
            Write-Host ('[PROBE_FAILED] {0}; response body exceeded 256 bytes.' -f $Probe.Label)
            $Failures++
        }
        elseif ($StatusMatches -and $HeadersMatch -and $BodyMatches) {
            Write-Host ('[PASS] {0}; HTTP {1}; exact health contract matched.' -f $Probe.Label, $Result.StatusCode) -ForegroundColor Green
        }
        elseif ($Probe.Label -eq 'READY' -and $Result.StatusCode -eq 503 -and $HeadersMatch -and $Result.Body -ceq '{"status":"not_ready"}') {
            Write-Host '[NOT_READY] READY; HTTP 503; exact not-ready contract matched.' -ForegroundColor Yellow
            $NotReady = $true
        }
        else {
            Write-Host ('[PROBE_FAILED] {0}; HTTP {1}; contentTypeMatch={2}; noStore={3}; bodyMatch={4}.' -f $Probe.Label, $Result.StatusCode, ($Result.ContentType -ceq 'application/json; charset=utf-8'), ($Result.CacheControl -match '(?i)(^|,)\s*no-store\s*(,|$)'), $BodyMatches)
            $Failures++
        }
    }

    Write-Host ''
    if ($Failures -gt 0) {
        Write-Blocked ('Loopback health contract probe failed for ' + $Failures + ' check(s).')
        return 2
    }
    if ($NotReady) {
        Write-Blocked 'The health contract is valid, but the application is not ready.'
        Write-Host '[INFO] Liveness and readiness are reported separately; no automatic action was taken.'
        return 2
    }

    Write-Host '[PASS] Both loopback health endpoints report live and ready.'
    Write-Host '[INFO] No credentials were sent; no application or authority state was changed.'
    return 0
}


function Invoke-ManifestHealthSweep([int]$TimeoutMs) {
    $ManifestPath = Join-Path $RepoRoot 'config/windows-services.manifest.json'
    if (-not (Test-Path -LiteralPath $ManifestPath -PathType Leaf)) {
        Write-Blocked 'The Windows service manifest is missing; no endpoints were probed.'
        return 2
    }

    try {
        $Manifest = Get-Content -LiteralPath $ManifestPath -Raw | ConvertFrom-Json
    }
    catch {
        Write-Blocked 'The Windows service manifest is invalid JSON; no endpoints were probed.'
        return 2
    }

    if ($Manifest.manifestId -ne 'mysticos-windows-services' -or
        $Manifest.status -ne 'staging-inventory-not-installable' -or
        $Manifest.policy.loopbackOnly -ne $true -or
        $Manifest.policy.productionActivationAuthorized -ne $false) {
        Write-Blocked 'Manifest identity or staging safety policy did not match; no endpoints were probed.'
        return 2
    }

    $Failures = 0
    $Probed = 0
    $ListenerTable = @()
    $ListenerTableUnknown = $false
    try {
        if ($null -eq (Get-Command Get-NetTCPConnection -ErrorAction SilentlyContinue)) {
            throw 'Get-NetTCPConnection unavailable'
        }
        $ListenerTable = @(Get-NetTCPConnection -State Listen -ErrorAction Stop)
    }
    catch {
        $ListenerTableUnknown = $true
        Write-Host '[LISTENER_TABLE_UNKNOWN] TCP LISTEN table unavailable; no HTTP health probes will be sent.'
    }

    Write-Host ('[INFO] Manifest-driven loopback sweep; timeout per request: {0} ms.' -f $TimeoutMs)
    Write-Host '[INFO] Uses manifest source-default ports only; runtime environment overrides are not inspected.'
    Write-Host '[INFO] Endpoint responses do not establish process identity, authority, or production approval.'
    Write-Host ''

    foreach ($Service in $Manifest.services) {
        $ServiceId = [string]$Service.id
        $Health = $Service.healthProbe
        $Listener = $Service.listener

        if ($Health.status -eq 'unsupported') {
            Write-Host ('[UNSUPPORTED] {0}; health contract is not implemented.' -f $ServiceId)
            $Failures++
            continue
        }
        if ($Health.status -ne 'implemented-machine2-verified' -or
            [string]$Listener.bindHost -ne '127.0.0.1' -or
            $null -eq $Listener.port -or
            [int]$Listener.port -lt 1 -or
            [int]$Listener.port -gt 65535 -or
            [string]$Health.livePath -ne '/_ops/live' -or
            [string]$Health.readyPath -ne '/_ops/ready') {
            Write-Host ('[CONFIG_UNKNOWN] {0}; manifest does not establish a supported loopback endpoint.' -f $ServiceId)
            $Failures++
            continue
        }

        $Port = [int]$Listener.port
        if ($ListenerTableUnknown) {
            Write-Host ('[LISTENER_UNKNOWN] {0}; TCP LISTEN table could not be verified; HTTP probe skipped.' -f $ServiceId)
            $Failures++
            continue
        }

        $PortListeners = @($ListenerTable | Where-Object { [int]$_.LocalPort -eq $Port })
        if ($PortListeners.Count -eq 0) {
            Write-Host ('[NOT_LISTENING] {0}; no TCP LISTEN endpoint was observed on manifest port {1}.' -f $ServiceId, $Port)
            $Failures++
            continue
        }

        $NonLoopbackListeners = @($PortListeners | Where-Object {
            try {
                $Address = [System.Net.IPAddress]::Parse([string]$_.LocalAddress)
                -not [System.Net.IPAddress]::IsLoopback($Address)
            }
            catch { $true }
        })
        if ($NonLoopbackListeners.Count -gt 0) {
            Write-Host ('[BIND_POLICY_BLOCKED] {0}; port {1} has a wildcard, LAN, public or unclassified listener; HTTP probe skipped.' -f $ServiceId, $Port)
            $Failures++
            continue
        }

        $Probed++
        Write-Host ('[SERVICE] {0}; candidate=http://127.0.0.1:{1}; portSource=manifest-default; listener=LOOPBACK' -f $ServiceId, $Port)

        $LiveOk = $false
        $ReadyOk = $false
        try {
            $Live = Invoke-LoopbackHealthRequest -Path ([string]$Health.livePath) -Port $Port -TimeoutMs $TimeoutMs
            $ExpectedLive = $Health.expectedLive
            $LiveHeadersMatch = $Live.ContentType -ceq [string]$ExpectedLive.contentType -and
                $Live.CacheControl -match '(?i)(^|,)\s*no-store\s*(,|$)'
            $LiveOk = -not $Live.Oversized -and
                $Live.StatusCode -eq [int]$ExpectedLive.status -and
                $LiveHeadersMatch -and
                $Live.Body -ceq [string]$ExpectedLive.body
            if ($LiveOk) {
                Write-Host ('[LIVE] {0}; HTTP {1}; contract matched.' -f $ServiceId, $Live.StatusCode) -ForegroundColor Green
            }
            else {
                Write-Host ('[LIVE_FAILED] {0}; HTTP {1}; contract mismatch or oversized response.' -f $ServiceId, $Live.StatusCode)
            }
        }
        catch {
            $ErrorType = $_.Exception.GetType().FullName
            $ErrorStatus = if ($_.Exception -is [System.Net.WebException]) { [string]$_.Exception.Status } else { 'N/A' }
            Write-Host ('[UNREACHABLE] {0}; LIVE request failed; errorType={1}; webStatus={2}' -f $ServiceId, $ErrorType, $ErrorStatus)
        }

        try {
            $Ready = Invoke-LoopbackHealthRequest -Path ([string]$Health.readyPath) -Port $Port -TimeoutMs $TimeoutMs
            $ExpectedReady = $Health.expectedReady
            $ExpectedNotReady = $Health.expectedNotReady
            $ReadyHeadersMatch = $Ready.ContentType -ceq [string]$ExpectedReady.contentType -and
                $Ready.CacheControl -match '(?i)(^|,)\s*no-store\s*(,|$)'
            if (-not $Ready.Oversized -and $Ready.StatusCode -eq [int]$ExpectedReady.status -and
                $ReadyHeadersMatch -and $Ready.Body -ceq [string]$ExpectedReady.body) {
                $ReadyOk = $true
                Write-Host ('[READY] {0}; HTTP {1}; contract matched.' -f $ServiceId, $Ready.StatusCode) -ForegroundColor Green
            }
            elseif ($null -ne $ExpectedNotReady -and -not $Ready.Oversized -and
                $Ready.StatusCode -eq [int]$ExpectedNotReady.status -and
                $Ready.ContentType -ceq [string]$ExpectedNotReady.contentType -and
                $Ready.CacheControl -match '(?i)(^|,)\s*no-store\s*(,|$)' -and
                $Ready.Body -ceq [string]$ExpectedNotReady.body) {
                Write-Host ('[NOT_READY] {0}; HTTP {1}; exact not-ready contract matched.' -f $ServiceId, $Ready.StatusCode) -ForegroundColor Yellow
            }
            else {
                Write-Host ('[READY_FAILED] {0}; HTTP {1}; contract mismatch or oversized response.' -f $ServiceId, $Ready.StatusCode)
            }
        }
        catch {
            $ErrorType = $_.Exception.GetType().FullName
            $ErrorStatus = if ($_.Exception -is [System.Net.WebException]) { [string]$_.Exception.Status } else { 'N/A' }
            Write-Host ('[UNREACHABLE] {0}; READY request failed; errorType={1}; webStatus={2}' -f $ServiceId, $ErrorType, $ErrorStatus)
        }

        if (-not $LiveOk -or -not $ReadyOk) {
            $Failures++
        }
    }

    Write-Host ''
    Write-Host ('[SUMMARY] probed={0}; failed-or-unsupported={1}; total={2}' -f $Probed, $Failures, $Manifest.services.Count)
    Write-Host '[INFO] No credentials were sent; no service was started, stopped, restarted, or reconfigured.'
    if ($Failures -gt 0) { return 2 }
    return 0
}

function Invoke-HealthSweep {
    Write-Host ''
    Write-Host 'MysticOS Windows Operations Manager — AUTOMATIC HEALTH SWEEP (READ ONLY)' -ForegroundColor Cyan
    if ($ProbeTimeoutMs -lt 1 -or $ProbeTimeoutMs -gt 60000) {
        Write-Blocked 'Pass an explicit -ProbeTimeoutMs between 1 and 60000.'
        return 2
    }
    return (Invoke-ManifestHealthSweep -TimeoutMs $ProbeTimeoutMs)
}

function Invoke-Monitor {
    Write-Host ''
    Write-Host 'MysticOS Windows Operations Manager — CONTINUOUS MONITOR (READ ONLY)' -ForegroundColor Cyan
    if ($ProbeTimeoutMs -lt 1 -or $ProbeTimeoutMs -gt 60000) {
        Write-Blocked 'Pass an explicit -ProbeTimeoutMs between 1 and 60000.'
        return 2
    }
    if ($MonitorIntervalSeconds -lt 5 -or $MonitorIntervalSeconds -gt 3600) {
        Write-Blocked 'Pass an explicit -MonitorIntervalSeconds between 5 and 3600.'
        return 2
    }

    Write-Host ('[INFO] Monitoring interval: {0} seconds; request timeout: {1} ms.' -f $MonitorIntervalSeconds, $ProbeTimeoutMs)
    Write-Host '[INFO] Press Ctrl+C to stop. This monitor never restarts or changes a service.'
    Write-Host '[INFO] Every cycle reads the staging manifest and probes only declared loopback health endpoints.'
    Write-Host ''

    while ($true) {
        $CycleStarted = Get-Date
        Write-Host ('=== MONITOR CYCLE {0} ===' -f $CycleStarted.ToString('yyyy-MM-dd HH:mm:ss'))
        $CycleExit = Invoke-ManifestHealthSweep -TimeoutMs $ProbeTimeoutMs
        if ($CycleExit -eq 0) {
            Write-Host '[CYCLE_STATUS] HEALTH_CONTRACTS_PASS'
        }
        else {
            Write-Host '[CYCLE_STATUS] DEGRADED_OR_UNMONITORED'
        }
        Write-Host ('[NEXT_CYCLE] Waiting {0} seconds.' -f $MonitorIntervalSeconds)
        Start-Sleep -Seconds $MonitorIntervalSeconds
    }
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

function Invoke-ManifestHealthChecks {
    $ManifestPath = Join-Path $RepoRoot 'config/windows-services.manifest.json'
    try {
        $Manifest = Get-Content -LiteralPath $ManifestPath -Raw -ErrorAction Stop | ConvertFrom-Json -ErrorAction Stop
    }
    catch {
        Write-Blocked 'The Windows service manifest could not be read or parsed; automatic health checks are blocked.'
        return 2
    }

    $NetTcpCommand = Get-Command Get-NetTCPConnection -ErrorAction SilentlyContinue
    if ($null -eq $NetTcpCommand) {
        Write-Blocked 'Get-NetTCPConnection is unavailable; automatic health checks cannot establish listener presence.'
        return 2
    }

    try {
        # Query once and filter locally; avoid the CIM OwningProcess filter known to fail on this host.
        $AllListeners = @(Get-NetTCPConnection -State Listen -ErrorAction Stop)
    }
    catch {
        $ErrorType = $_.Exception.GetType().FullName
        $ErrorId = $_.FullyQualifiedErrorId
        Write-Blocked ('TCP LISTEN inventory failed; errorType={0}; errorId={1}' -f $ErrorType, $ErrorId)
        return 2
    }

    $RequiredFailures = 0
    $Checked = 0
    Write-Host '[INFO] Automatic checks use manifest source-default loopback ports and a 2000ms timeout per HTTP request.'
    Write-Host '[INFO] Runtime service environment overrides are not inspected; endpoint identity remains unverified.'
    Write-Host '[INFO] Only fixed unauthenticated GET health paths are requested; no credentials or request bodies are sent.'

    foreach ($Service in $Manifest.services) {
        $Probe = $Service.healthProbe
        if ($null -eq $Probe -or $Probe.status -eq 'unsupported') {
            Write-Host ('[HEALTH_UNSUPPORTED] service={0}' -f $Service.id)
            continue
        }

        $Listener = $Service.listener
        if ($Listener.bindHost -ne '127.0.0.1' -or $null -eq $Listener.port -or
            $null -eq $Probe.timeoutMs -or [int]$Probe.timeoutMs -lt 1) {
            Write-Host ('[HEALTH_CONFIG_BLOCKED] service={0}; manifest endpoint or timeout is unresolved.' -f $Service.id)
            if ($Service.classification -ne 'optional') { $RequiredFailures++ }
            continue
        }

        $Port = [int]$Listener.port
        $PortListeners = @($AllListeners | Where-Object { [int]$_.LocalPort -eq $Port })
        if ($PortListeners.Count -eq 0) {
            if ($Service.classification -eq 'optional') {
                Write-Host ('[OPTIONAL_NOT_LISTENING] service={0}; sourceDefaultPort={1}' -f $Service.id, $Port)
            }
            else {
                Write-Host ('[NOT_LISTENING] service={0}; sourceDefaultPort={1}' -f $Service.id, $Port)
                $RequiredFailures++
            }
            continue
        }

        $LoopbackListeners = @()
        $NonLoopbackListeners = @()
        foreach ($Entry in $PortListeners) {
            $ParsedAddress = $null
            $IsLoopback = $false
            try {
                $ParsedAddress = [System.Net.IPAddress]::Parse([string]$Entry.LocalAddress)
                $IsLoopback = [System.Net.IPAddress]::IsLoopback($ParsedAddress)
            }
            catch {
                $IsLoopback = $false
            }
            if ($IsLoopback) { $LoopbackListeners += $Entry }
            else { $NonLoopbackListeners += $Entry }
        }

        if ($NonLoopbackListeners.Count -gt 0 -or $LoopbackListeners.Count -eq 0) {
            Write-Host ('[BIND_POLICY_BLOCKED] service={0}; sourceDefaultPort={1}; nonLoopbackOrUnclassifiedListener=true; no HTTP request sent.' -f $Service.id, $Port)
            if ($Service.classification -ne 'optional') { $RequiredFailures++ }
            continue
        }

        $Checked++
        $Live = $null
        $Ready = $null
        $RequestFailed = $false
        foreach ($Path in @([string]$Probe.livePath, [string]$Probe.readyPath)) {
            try {
                $Result = Invoke-LoopbackHealthRequest -Path $Path -Port $Port -TimeoutMs ([int]$Probe.timeoutMs)
                if ($Path -eq $Probe.livePath) { $Live = $Result } else { $Ready = $Result }
            }
            catch {
                $ErrorType = $_.Exception.GetType().FullName
                $ErrorStatus = if ($_.Exception -is [System.Net.WebException]) { [string]$_.Exception.Status } else { 'N/A' }
                Write-Host ('[HEALTH_REQUEST_FAILED] service={0}; path={1}; errorType={2}; webStatus={3}; endpointIdentity=UNVERIFIED' -f $Service.id, $Path, $ErrorType, $ErrorStatus)
                $RequestFailed = $true
            }
        }

        if ($RequestFailed -or $null -eq $Live -or $null -eq $Ready) {
            if ($Service.classification -ne 'optional') { $RequiredFailures++ }
            continue
        }

        $LiveHeaders = $Live.ContentType -ceq $Probe.expectedLive.contentType -and
            $Live.CacheControl -match '(?i)(^|,)\s*no-store\s*(,|$)'
        $LiveMatches = -not $Live.Oversized -and $Live.StatusCode -eq [int]$Probe.expectedLive.status -and
            $Live.Body -ceq [string]$Probe.expectedLive.body -and $LiveHeaders

        $ReadyHeaders = $Ready.ContentType -ceq $Probe.expectedReady.contentType -and
            $Ready.CacheControl -match '(?i)(^|,)\s*no-store\s*(,|$)'
        $ReadyMatches = -not $Ready.Oversized -and $Ready.StatusCode -eq [int]$Probe.expectedReady.status -and
            $Ready.Body -ceq [string]$Probe.expectedReady.body -and $ReadyHeaders

        $NotReadyMatches = $null -ne $Probe.expectedNotReady -and -not $Ready.Oversized -and
            $Ready.StatusCode -eq [int]$Probe.expectedNotReady.status -and
            $Ready.Body -ceq [string]$Probe.expectedNotReady.body -and
            $Ready.ContentType -ceq [string]$Probe.expectedNotReady.contentType -and
            $Ready.CacheControl -match '(?i)(^|,)\s*no-store\s*(,|$)'

        if (-not $LiveMatches) {
            Write-Host ('[HEALTH_LIVE_FAILED] service={0}; endpointIdentity=UNVERIFIED' -f $Service.id)
            if ($Service.classification -ne 'optional') { $RequiredFailures++ }
        }
        elseif ($ReadyMatches) {
            Write-Host ('[HEALTH_PASS] service={0}; sourceDefaultPort={1}; endpointIdentity=UNVERIFIED; live=200; ready=200' -f $Service.id, $Port) -ForegroundColor Green
        }
        elseif ($NotReadyMatches) {
            Write-Host ('[HEALTH_NOT_READY] service={0}; sourceDefaultPort={1}; endpointIdentity=UNVERIFIED; live=200; ready=503' -f $Service.id, $Port) -ForegroundColor Yellow
            if ($Service.classification -ne 'optional') { $RequiredFailures++ }
        }
        else {
            Write-Host ('[HEALTH_READY_FAILED] service={0}; sourceDefaultPort={1}; endpointIdentity=UNVERIFIED; httpStatus={2}; contentTypeMatch={3}; noStore={4}; bodyMatch={5}' -f $Service.id, $Port, $Ready.StatusCode, ($Ready.ContentType -ceq $Probe.expectedReady.contentType), ($Ready.CacheControl -match '(?i)(^|,)\s*no-store\s*(,|$)'), ($Ready.Body -ceq [string]$Probe.expectedReady.body))
            if ($Service.classification -ne 'optional') { $RequiredFailures++ }
        }
    }

    Write-Host ('[INFO] Manifest endpoints with a loopback listener checked: {0}.' -f $Checked)
    if ($RequiredFailures -gt 0) {
        Write-Blocked ('Automatic health scan found ' + $RequiredFailures + ' required service issue(s).')
        return 2
    }

    Write-Host '[PASS] All required manifest endpoints with listeners passed the health contract.'
    Write-Host '[INFO] This is a one-shot health scan, not a background supervisor; no restart or authority action is performed.'
    return 0
}


function Invoke-Health {
    Write-Host ''
    Write-Host 'MysticOS Windows Operations Manager — HEALTH (AUTOMATIC, READ ONLY)' -ForegroundColor Cyan
    $States = @(Get-ManagedServiceState)
    $Installed = @($States | Where-Object { $_.State -ne 'NOT_INSTALLED' })
    foreach ($Item in $States) {
        $Label = if ($Item.State -eq 'Running') { 'SCM_RUNNING' } elseif ($Item.State -eq 'NOT_INSTALLED') { 'SCM_NOT_INSTALLED' } else { 'SCM_' + $Item.State.ToUpperInvariant() }
        Write-Host ('[{0}] {1}' -f $Label, $Item.Id)
    }

    $ProbeExitCode = Invoke-ManifestHealthChecks
    if ($Installed.Count -eq 0) {
        Write-Blocked 'No MysticOS Windows services are registered in SCM; standalone listeners are not automatically adopted as managed services.'
        return 2
    }
    if ($ProbeExitCode -ne 0) { return $ProbeExitCode }

    $NonRunning = @($Installed | Where-Object { $_.State -ne 'Running' })
    if ($NonRunning.Count -gt 0) {
        Write-Blocked 'One or more installed MysticOS services are not running.'
        return 2
    }

    Write-Host '[PASS] SCM state and manifest health checks completed.'
    return 0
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
    'Inventory' {
        Invoke-ReadOnlyInventory
        exit 0
    }
    'NodeInventory' {
        Invoke-ReadOnlyNodeProcessInventory
        exit 0
    }
    'ProbeLoopbackHealth' {
        $ExitCode = Invoke-ProbeLoopbackHealth
        exit $ExitCode
    }
    'HealthSweep' {
        $ExitCode = Invoke-HealthSweep
        exit $ExitCode
    }
    'Monitor' {
        Invoke-Monitor
        exit 0
    }
}
