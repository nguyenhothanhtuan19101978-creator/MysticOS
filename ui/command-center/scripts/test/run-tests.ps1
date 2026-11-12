
param(
    [Parameter(Mandatory = $true)]
    [string]$Suite,

    [Parameter(Mandatory = $false)]
    [string]$File
)

$ErrorActionPreference = "Stop"

$scriptDir = $PSScriptRoot
$repoRoot = (Resolve-Path (Join-Path $scriptDir "../..")).Path
$manifestPath = Join-Path $scriptDir "test-manifest.json"

if (-not (Test-Path $manifestPath)) {
    throw "Test manifest not found: $manifestPath"
}

$manifestRaw = Get-Content $manifestPath -Raw
$manifestRaw = $manifestRaw.TrimStart([char]0xFEFF)
$manifest = $manifestRaw | ConvertFrom-Json

$suiteNames = @($manifest.suites.PSObject.Properties.Name)

if ($Suite -ne "all" -and $Suite -notin $suiteNames) {
    throw "Unknown suite '$Suite'. Available: $($suiteNames -join ', '), all"
}

if ($Suite -eq "all" -and $File) {
    throw "Focused file execution requires one explicit suite. Do not use -Suite all with -File."
}

$selectedSuites = if ($Suite -eq "all") {
    $suiteNames
} else {
    @($Suite)
}

$resolvedTestFile = $null
$relativeTestFile = $null

if ($File) {
    $candidatePath = if ([System.IO.Path]::IsPathRooted($File)) {
        $File
    } else {
        Join-Path $repoRoot $File
    }

    if (-not (Test-Path -LiteralPath $candidatePath -PathType Leaf)) {
        throw "Test file not found: $candidatePath"
    }

    $resolvedTestFile = (Resolve-Path -LiteralPath $candidatePath).Path
    $repoPrefix = $repoRoot.TrimEnd('\', '/') + [System.IO.Path]::DirectorySeparatorChar

    if (-not $resolvedTestFile.StartsWith(
        $repoPrefix,
        [System.StringComparison]::OrdinalIgnoreCase
    )) {
        throw "Test file must be inside the command-center workspace: $repoRoot"
    }

    if ([System.IO.Path]::GetExtension($resolvedTestFile) -notin @(".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs")) {
        throw "Unsupported test file extension: $resolvedTestFile"
    }

    $relativeTestFile = $resolvedTestFile.Substring($repoPrefix.Length).Replace('\', '/')
}

Set-Location $repoRoot

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss-fff"
$commit = (& git rev-parse --short HEAD 2>$null | Out-String).Trim()
if (-not $commit) { $commit = "unknown" }

$runId = "$timestamp-$commit"
$reportRoot = Join-Path $repoRoot "reports/test-runs/$runId"
New-Item -ItemType Directory -Force -Path $reportRoot | Out-Null

$runStarted = Get-Date
$results = @()
$overallStatus = "PASS"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "MYSTICOS TEST RUNNER" -ForegroundColor Cyan
Write-Host "Suite: $Suite"
if ($File) {
    Write-Host "Focused file: $relativeTestFile"
}
Write-Host "Commit: $commit"
Write-Host "Evidence: $reportRoot"
Write-Host "========================================" -ForegroundColor Cyan

foreach ($suiteName in $selectedSuites) {
    $suiteDefinition = $manifest.suites.$suiteName
    $suiteStatus = "PASS"
    $commandIndex = 0

    Write-Host ""
    if ($File) {
        Write-Host "===== FOCUSED TEST: $suiteName =====" -ForegroundColor Yellow
    } else {
        Write-Host "===== SUITE: $suiteName =====" -ForegroundColor Yellow
        Write-Host $suiteDefinition.description
    }

    $commandsToRun = if ($File) {
        @("FOCUSED_VITEST_FILE")
    } else {
        @($suiteDefinition.commands)
    }

    foreach ($command in $commandsToRun) {
        $commandIndex++

        $logName = if ($File) {
            "focused-{0:D2}.log" -f $commandIndex
        } else {
            "{0}-{1:D2}.log" -f $suiteName, $commandIndex
        }

        $logPath = Join-Path $reportRoot $logName
        $started = Get-Date
        $status = "INCOMPLETE"
        $exitCode = $null
        $errorMessage = $null

        $displayCommand = if ($File) {
            "npx vitest run `"$relativeTestFile`" --reporter=verbose"
        } else {
            $command
        }

        Write-Host ""
        Write-Host "[$suiteName $commandIndex] $displayCommand" -ForegroundColor Cyan


        try {
            if ($File) {
                $vitestCmd = Join-Path $repoRoot "node_modules\.bin\vitest.cmd"

                if (-not (Test-Path -LiteralPath $vitestCmd)) {
                    throw "Local Vitest executable not found: $vitestCmd"
                }

                & $vitestCmd run $relativeTestFile --reporter=verbose *> $logPath
                $exitCode = $LASTEXITCODE
            } else {
                $cmdLine = "$command > `"$logPath`" 2>&1"
                & $env:ComSpec /d /c $cmdLine
                $exitCode = $LASTEXITCODE
            }

            if ($null -eq $exitCode) {
                $status = "INCOMPLETE"
            } elseif ($exitCode -eq 0) {
                $status = "PASS"
            } else {
                $status = "FAIL"
            }
        }
        catch {
            $errorMessage = $_.Exception.Message
            $status = "INCOMPLETE"
            $errorMessage | Set-Content -Path $logPath -Encoding UTF8
        }


        $ended = Get-Date
        $duration = [math]::Round(($ended - $started).TotalSeconds, 2)

        $results += [pscustomobject]@{
            suite = $suiteName
            command = $displayCommand
            file = $relativeTestFile
            log = $logName
            startedAt = $started.ToString("o")
            endedAt = $ended.ToString("o")
            durationSeconds = $duration
            exitCode = $exitCode
            status = $status
            error = $errorMessage
        }

        Write-Host "Result: $status | Exit: $exitCode | ${duration}s"

        if ($status -ne "PASS") {
            $suiteStatus = $status

            if ($status -eq "INCOMPLETE") {
                $overallStatus = "INCOMPLETE"
            } elseif ($overallStatus -ne "INCOMPLETE") {
                $overallStatus = "FAIL"
            }

            Write-Host "Stopping remaining commands in suite '$suiteName'." -ForegroundColor Red
            break
        }
    }

    Write-Host "Suite result: $suiteStatus" -ForegroundColor $(if ($suiteStatus -eq "PASS") { "Green" } else { "Red" })
}

$runEnded = Get-Date
$gitStatus = (& git status --short 2>$null | Out-String).Trim()

$summary = [pscustomobject]@{
    schemaVersion = 1
    runId = $runId
    suiteRequested = $Suite
    fileRequested = $relativeTestFile
    executionMode = if ($File) { "FOCUSED_FILE" } else { "SUITE" }
    selectedSuites = $selectedSuites
    branch = (& git branch --show-current 2>$null | Out-String).Trim()
    commit = (& git rev-parse HEAD 2>$null | Out-String).Trim()
    workingTree = if ($gitStatus) { "DIRTY" } else { "CLEAN" }
    gitStatus = $gitStatus
    startedAt = $runStarted.ToString("o")
    endedAt = $runEnded.ToString("o")
    durationSeconds = [math]::Round(($runEnded - $runStarted).TotalSeconds, 2)
    status = $overallStatus
    results = $results
}

$summaryPath = Join-Path $reportRoot "summary.json"
$summary | ConvertTo-Json -Depth 10 |
    Set-Content -Path $summaryPath -Encoding UTF8

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "FINAL STATUS: $overallStatus" -ForegroundColor $(if ($overallStatus -eq "PASS") { "Green" } else { "Red" })
Write-Host "Summary: $summaryPath"
Write-Host "========================================" -ForegroundColor Cyan

if ($overallStatus -eq "INCOMPLETE") { exit 2 }
if ($overallStatus -eq "FAIL") { exit 1 }
exit 0
