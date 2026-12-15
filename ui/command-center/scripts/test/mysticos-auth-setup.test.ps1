[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
if ($env:OS -ne 'Windows_NT') { throw 'This isolated setup test harness requires Windows PowerShell and NTFS.' }

$ScriptsRoot = Split-Path -Parent $PSScriptRoot
$SetupSource = Join-Path $ScriptsRoot 'mysticos-auth-setup.ps1'
$TemplateSource = Join-Path $ScriptsRoot 'mysticos-auth-local-config.template.ps1'
if (-not (Test-Path -LiteralPath $SetupSource -PathType Leaf)) { throw "Setup script not found: $SetupSource" }
if (-not (Test-Path -LiteralPath $TemplateSource -PathType Leaf)) { throw "Setup template not found: $TemplateSource" }

$PowerShellExe = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
if (-not (Test-Path -LiteralPath $PowerShellExe -PathType Leaf)) { throw 'Windows PowerShell executable was not found.' }

$WrapperSource = @'
param(
    [Parameter(Mandatory = $true)][string]$SetupPath,
    [string]$NodeVersion = "v24.18.0",
    [int]$FailAclAt = 0,
    [switch]$NoCleanup,
    [switch]$Cancel,
    [switch]$Production
)
$ErrorActionPreference = "Stop"
$script:AclCalls = 0
$env:OS = "Windows_NT"
$env:NODE_ENV = if ($Production) { "production" } else { "test" }
$env:MYSTICOS_ENVIRONMENT = "test"
function icacls.exe {
    $script:AclCalls++
    $global:LASTEXITCODE = if ($FailAclAt -eq $script:AclCalls) { 1 } else { 0 }
    return
}
function node {
    $global:LASTEXITCODE = 0
    return $NodeVersion
}
function Read-Host { return "CANCEL" }
if ($NoCleanup) {
    function Remove-Item {
        [CmdletBinding()]
        param([string]$LiteralPath, [switch]$Force)
        # Deliberately leave the generated file in place to simulate cleanup failure.
        return
    }
}
if ($Cancel) { & $SetupPath } else { & $SetupPath -ConfirmLocal }
$SetupExitCode = $LASTEXITCODE
exit $SetupExitCode
'@

function Assert-Condition {
    param([bool]$Condition, [string]$Message)
    if (-not $Condition) { throw $Message }
}

function Invoke-SetupScenario {
    param(
        [Parameter(Mandatory = $true)][string]$Name,
        [int]$FailAclAt = 0,
        [string]$NodeVersion = 'v24.18.0',
        [switch]$CreateConfig,
        [switch]$RemoveTemplate,
        [switch]$Cancel,
        [switch]$Production,
        [switch]$NoCleanup
    )
    $ScenarioRoot = Join-Path ([System.IO.Path]::GetTempPath()) ('MysticOS-AuthSetup-' + [guid]::NewGuid().ToString('N'))
    $ScriptsDir = Join-Path $ScenarioRoot 'scripts'
    New-Item -ItemType Directory -Path $ScriptsDir -Force | Out-Null
    Copy-Item -LiteralPath $SetupSource -Destination (Join-Path $ScriptsDir 'mysticos-auth-setup.ps1')
    Copy-Item -LiteralPath $TemplateSource -Destination (Join-Path $ScriptsDir 'mysticos-auth-local-config.template.ps1')
    $ConfigPath = Join-Path $ScenarioRoot '.env.mysticos-auth.ps1'
    if ($CreateConfig) { [System.IO.File]::WriteAllText($ConfigPath, 'sentinel-config') }
    if ($RemoveTemplate) { Remove-Item -LiteralPath (Join-Path $ScriptsDir 'mysticos-auth-local-config.template.ps1') -Force }
    $WrapperPath = Join-Path $ScenarioRoot 'invoke-setup.ps1'
    [System.IO.File]::WriteAllText($WrapperPath, $WrapperSource, (New-Object System.Text.UTF8Encoding($false)))

    try {
        $Arguments = @(
            '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass',
            '-File', $WrapperPath,
            '-SetupPath', (Join-Path $ScriptsDir 'mysticos-auth-setup.ps1'),
            '-NodeVersion', $NodeVersion,
            '-FailAclAt', [string]$FailAclAt
        )
        if ($Cancel) { $Arguments += '-Cancel' }
        if ($Production) { $Arguments += '-Production' }
        if ($NoCleanup) { $Arguments += '-NoCleanup' }
        $QuotedArguments = @($Arguments | ForEach-Object { '"' + [string]$_ + '"' })
        $ProcessInfo = New-Object System.Diagnostics.ProcessStartInfo
        $ProcessInfo.FileName = $PowerShellExe
        $ProcessInfo.Arguments = $QuotedArguments -join ' '
        $ProcessInfo.WorkingDirectory = $ScenarioRoot
        $ProcessInfo.UseShellExecute = $false
        $ProcessInfo.CreateNoWindow = $true
        $ProcessInfo.RedirectStandardOutput = $true
        $ProcessInfo.RedirectStandardError = $true
        $Process = New-Object System.Diagnostics.Process
        $Process.StartInfo = $ProcessInfo
        if (-not $Process.Start()) { throw 'Could not start isolated Windows PowerShell process.' }
        $StdOutTask = $Process.StandardOutput.ReadToEndAsync()
        $StdErrTask = $Process.StandardError.ReadToEndAsync()
        $Process.WaitForExit()
        $ExitCode = $Process.ExitCode
        $Output = @($StdOutTask.Result, $StdErrTask.Result) | Where-Object { -not [string]::IsNullOrWhiteSpace($_) }
        $OutputText = ($Output -join [Environment]::NewLine)
        $Process.Dispose()
        $DiagnosticOutput = @($OutputText -split '\r?\n' | Select-Object -First 4) -join [Environment]::NewLine
        $ConfigExists = Test-Path -LiteralPath $ConfigPath -PathType Leaf
        $ConfigContent = if ($ConfigExists) { [System.IO.File]::ReadAllText($ConfigPath) } else { $null }
        $DataRootExists = Test-Path -LiteralPath (Join-Path $ScenarioRoot 'data\auth-local')
        [pscustomobject]@{
            Name = $Name
            ExitCode = $ExitCode
            ConfigExists = $ConfigExists
            ConfigContent = $ConfigContent
            DataRootExists = $DataRootExists
            Output = $OutputText
            OutputText = $DiagnosticOutput
        }
    }
    finally {
        if (Test-Path -LiteralPath $ScenarioRoot) { Remove-Item -LiteralPath $ScenarioRoot -Recurse -Force }
    }
}

$script:Results = @()
$script:Failures = @()
function Run-Check {
    param([string]$Name, [scriptblock]$Action)
    try {
        & $Action
        $script:Results += [pscustomobject]@{ Check = $Name; Result = 'PASS' }
    }
    catch {
        $script:Failures += [pscustomobject]@{ Check = $Name; Result = 'FAIL'; Detail = $_.Exception.Message }
    }
}

Run-Check 'Successful setup directs operators to guarded local Auth orchestration' {
    $r = Invoke-SetupScenario -Name 'successful-setup'
    Assert-Condition ($r.ExitCode -eq 0) ("Expected successful setup exit code 0. ExitCode={0}; Output={1}" -f $r.ExitCode, $r.OutputText)
    Assert-Condition ($r.ConfigExists) 'Successful setup did not generate the local config.'
    Assert-Condition ($r.Output -match 'npm run mysticos:auth:local') 'Expected the guarded local Auth orchestrator command.'
    Assert-Condition ($r.Output -notmatch 'Enable-MysticOSFounderAuthLocal|\. \.\\\.env\.mysticos-auth\.ps1|founder:auth:check') 'Setup output retained legacy manual activation instructions.'
    Assert-Condition ($r.Output -notmatch 'MYSTICOS_FOUNDER_STEP_UP_(SIGNING|SERVICE)_KEY') 'Setup output must not disclose step-up key material or variable assignments.'
}
Run-Check 'Existing config is not overwritten' {
    $r = Invoke-SetupScenario -Name 'existing-config' -CreateConfig
    Assert-Condition ($r.ExitCode -eq 1) ("Expected exit code 1 for existing config. ExitCode={0}; Output={1}" -f $r.ExitCode, $r.OutputText)
    Assert-Condition ($r.ConfigContent -ceq 'sentinel-config') 'Existing config content changed.'
    Assert-Condition ($r.Output -match 'Refusing to overwrite') 'Expected no-overwrite diagnostic.'
}
Run-Check 'Production environment stops before filesystem changes' {
    $r = Invoke-SetupScenario -Name 'production' -Production
    Assert-Condition ($r.ExitCode -eq 1) ("Expected exit code 1 in production. ExitCode={0}; Output={1}" -f $r.ExitCode, $r.OutputText)
    Assert-Condition (-not $r.DataRootExists -and -not $r.ConfigExists) 'Production guard changed filesystem state.'
}
Run-Check 'Unsupported Node version stops before filesystem changes' {
    $r = Invoke-SetupScenario -Name 'unsupported-node' -NodeVersion 'v22.0.0'
    Assert-Condition ($r.ExitCode -eq 1) ("Expected exit code 1 for unsupported Node. ExitCode={0}; Output={1}" -f $r.ExitCode, $r.OutputText)
    Assert-Condition (-not $r.DataRootExists -and -not $r.ConfigExists) 'Node guard changed filesystem state.'
}
Run-Check 'Interactive cancellation stops before filesystem changes' {
    $r = Invoke-SetupScenario -Name 'cancel' -Cancel
    Assert-Condition ($r.ExitCode -eq 1) ("Expected exit code 1 after cancellation. ExitCode={0}; Output={1}" -f $r.ExitCode, $r.OutputText)
    Assert-Condition (-not $r.DataRootExists -and -not $r.ConfigExists) 'Cancellation changed filesystem state.'
}
Run-Check 'Directory ACL failure blocks config generation' {
    $r = Invoke-SetupScenario -Name 'directory-acl-failure' -FailAclAt 1
    Assert-Condition ($r.ExitCode -eq 1) ("Expected exit code 1 for directory ACL failure. ExitCode={0}; Output={1}" -f $r.ExitCode, $r.OutputText)
    Assert-Condition (-not $r.ConfigExists) 'Config was generated after directory ACL failure.'
    Assert-Condition ($r.Output -match 'Could not restrict NTFS permissions') 'Expected directory ACL diagnostic.'
}
Run-Check 'Missing template blocks config generation' {
    $r = Invoke-SetupScenario -Name 'missing-template' -RemoveTemplate
    Assert-Condition ($r.ExitCode -eq 1) ("Expected exit code 1 for missing template. ExitCode={0}; Output={1}" -f $r.ExitCode, $r.OutputText)
    Assert-Condition (-not $r.ConfigExists) 'Config was generated without a template.'
    Assert-Condition ($r.Output -match 'template is missing') 'Expected missing-template diagnostic.'
}
Run-Check 'Config ACL failure removes generated config' {
    $r = Invoke-SetupScenario -Name 'config-acl-failure' -FailAclAt 6
    Assert-Condition ($r.ExitCode -eq 1) ("Expected exit code 1 for config ACL failure. ExitCode={0}; Output={1}" -f $r.ExitCode, $r.OutputText)
    Assert-Condition (-not $r.ConfigExists) 'Generated config remained after cleanup path.'
    Assert-Condition ($r.Output -match 'Could not protect generated key file') 'Expected config ACL diagnostic.'
    Assert-Condition ($r.Output -match 'The generated file was removed') 'Expected confirmed cleanup-success diagnostic.'
}
Run-Check 'Cleanup failure is reported without claiming file removal' {
    $r = Invoke-SetupScenario -Name 'cleanup-failure' -FailAclAt 6 -NoCleanup
    Assert-Condition ($r.ExitCode -eq 1) ("Expected exit code 1 for config ACL failure. ExitCode={0}; Output={1}" -f $r.ExitCode, $r.OutputText)
    Assert-Condition ($r.ConfigExists) 'Expected simulated cleanup failure to leave config present.'
    Assert-Condition ($r.Output -match 'Cleanup failed; the generated key file remains at:') 'Expected explicit cleanup-failure diagnostic.'
    Assert-Condition ($r.Output -notmatch 'The generated file was removed') 'Cleanup failure must not claim the file was removed.'
}

$script:Results | Format-Table -AutoSize
if ($script:Failures.Count -gt 0) {
    $script:Failures | Format-Table -AutoSize
    throw ("Auth setup test harness failed: {0} check(s)." -f $script:Failures.Count)
}
Write-Host ("PASS: {0} isolated checks completed. Cleanup success and failure handling were verified." -f $script:Results.Count) -ForegroundColor Green
