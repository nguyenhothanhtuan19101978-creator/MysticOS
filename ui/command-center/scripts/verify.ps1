
$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

$logDirectory = Join-Path $repoRoot "logs\verify"
New-Item -ItemType Directory -Path $logDirectory -Force | Out-Null

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$logPath = Join-Path $logDirectory "verify-$timestamp.log"

$transcriptStarted = $false
$verifyExitCode = 0

function Invoke-Check {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Name,

        [Parameter(Mandatory = $true)]
        [scriptblock]$Command
    )

    Write-Host ""
    Write-Host "=== $Name ===" -ForegroundColor Cyan



    $previousErrorActionPreference = $ErrorActionPreference
    $commandExitCode = 0

    try {
        $ErrorActionPreference = "Continue"

        # Capture native stderr without allowing it to interrupt verification.
        & $Command 2>&1 | ForEach-Object {
            Write-Host "$_"
        }

        # Read the native process exit code immediately after the pipeline.
        $commandExitCode = $LASTEXITCODE
    }
    catch {
        Write-Host "COMMAND ERROR: $($_.Exception.Message)" -ForegroundColor Red
        $commandExitCode = 1
    }
    finally {
        $ErrorActionPreference = $previousErrorActionPreference
    }



    if ($null -eq $commandExitCode) {
        $commandExitCode = 0
    }

    if ($commandExitCode -ne 0) {
        Write-Host "FAILED: $Name (exit code $commandExitCode)" -ForegroundColor Red
        return [int]$commandExitCode
    }

    Write-Host "PASSED: $Name" -ForegroundColor Green
    return 0
}

try {
    Start-Transcript -Path $logPath -Force | Out-Null
    $transcriptStarted = $true

    Write-Host "MysticOS verification"
    Write-Host "Started: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz')"
    Write-Host "Repository: $repoRoot"
    Write-Host "Log: $logPath"

    $checks = @(
        @{
            Name = "Git whitespace check"
            Command = { git diff --check }
        },
        @{
            Name = "Prettier changed-file check"
            Command = { npm.cmd run format:check }
        },
        @{
            Name = "TypeScript and production build"
            Command = { npm.cmd run build }
        },
        @{
            Name = "Vitest test suite"
            Command = { npm.cmd exec -- vitest run --reporter=verbose }
        }
    )

    foreach ($check in $checks) {
        $checkExitCode = Invoke-Check `
            -Name $check.Name `
            -Command $check.Command

        if ($checkExitCode -ne 0) {
            $verifyExitCode = $checkExitCode
            break
        }
    }

    if ($verifyExitCode -eq 0) {
        Write-Host ""
        Write-Host "=== Final Git status ===" -ForegroundColor Cyan
        git status --short

        if ($LASTEXITCODE -ne 0) {
            $verifyExitCode = [int]$LASTEXITCODE
        }
    }

    if ($verifyExitCode -eq 0) {
        Write-Host ""
        Write-Host "VERIFICATION PASSED" -ForegroundColor Green
    }
    else {
        Write-Host ""
        Write-Host "VERIFICATION FAILED (exit code $verifyExitCode)" -ForegroundColor Red
    }
}
catch {
    $verifyExitCode = 1
    Write-Host "VERIFICATION ERROR: $_" -ForegroundColor Red
}
finally {
    if ($transcriptStarted) {
        try {
            Write-Host "Finished: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz')"
            Write-Host "VERIFY_EXIT_CODE=$verifyExitCode"
            Stop-Transcript | Out-Null
        }
        catch {
            Write-Host "WARNING: Could not finish transcript cleanly: $_"
            if ($verifyExitCode -eq 0) {
                $verifyExitCode = 1
            }
        }
    }
}

Write-Host ""
Write-Host "VERIFY_EXIT_CODE=$verifyExitCode"
Write-Host "VERIFY_LOG=$logPath"

exit $verifyExitCode
