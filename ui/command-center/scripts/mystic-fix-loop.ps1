[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidateNotNullOrEmpty()]
    [string[]]$TestPath,

    [string[]]$CommitFiles = @(),

    [string]$CommitMessage = "",

    [switch]$CommitAndPush
)

$ErrorActionPreference = "Stop"
# Accept semicolon-separated lists when launched with powershell.exe -File.
$TestPath = @(
    foreach ($entry in $TestPath) {
        foreach ($part in ($entry -split ";")) {
            $value = $part.Trim()
            if ($value) { $value }
        }
    }
)
$CommitFiles = @(
    foreach ($entry in $CommitFiles) {
        foreach ($part in ($entry -split ";")) {
            $value = $part.Trim()
            if ($value) { $value }
        }
    }
)

function Stop-Workflow {
    param([Parameter(Mandatory = $true)][string]$Message)
    Write-Host ""
    Write-Host "STOP: $Message" -ForegroundColor Red
    exit 1
}

function Invoke-Native {
    param(
        [Parameter(Mandatory = $true)][string]$Name,
        [Parameter(Mandatory = $true)][scriptblock]$Command
    )

    Write-Host ""
    Write-Host "=== $Name ===" -ForegroundColor Cyan
    & $Command
    $exitCode = $LASTEXITCODE
    if ($exitCode -ne 0) {
        Stop-Workflow "$Name failed (exit code $exitCode). No further commit/push actions will be attempted."
    }
}

# The script lives under ui/command-center/scripts in this repository.
# Keep npm/Vitest commands rooted at the package directory, but normalize
# staged Git paths relative to the actual Git top-level directory.
$packageRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location $packageRoot

if (-not (Test-Path (Join-Path $packageRoot "package.json") -PathType Leaf)) {
    Stop-Workflow "package.json was not found at package root: $packageRoot"
}

$gitRoot = (& git rev-parse --show-toplevel 2>$null)
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace(($gitRoot -join ""))) {
    Stop-Workflow "Could not determine the Git repository root."
}
$gitRoot = ($gitRoot | Select-Object -First 1).Trim()
$gitPrefix = (& git rev-parse --show-prefix 2>$null)
if ($LASTEXITCODE -ne 0) {
    Stop-Workflow "Could not determine the path prefix from Git root to package root."
}
$gitPrefix = ($gitPrefix | Select-Object -First 1)
if ($null -eq $gitPrefix) { $gitPrefix = "" } else { $gitPrefix = $gitPrefix.Trim() }
if ($gitPrefix -and -not $gitPrefix.EndsWith("/")) { $gitPrefix += "/" }

$branch = (& git branch --show-current).Trim()
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($branch)) {
    Stop-Workflow "Could not determine the current Git branch. Ensure HEAD is attached to a branch."
}

$origin = (& git remote get-url origin 2>$null)
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace(($origin -join ""))) {
    Stop-Workflow "Git remote 'origin' is not configured."
}

if ($CommitAndPush) {
    if ([string]::IsNullOrWhiteSpace($CommitMessage)) {
        Stop-Workflow "-CommitMessage is required when using -CommitAndPush."
    }
    if ($CommitFiles.Count -eq 0) {
        Stop-Workflow "-CommitFiles must explicitly list the files to include in the commit."
    }

    $initialStaged = @(& git diff --cached --name-only)
    if ($LASTEXITCODE -ne 0) {
        Stop-Workflow "Could not inspect the Git index."
    }
    if ($initialStaged.Count -gt 0) {
        Stop-Workflow "The Git index already has staged changes ($($initialStaged -join ', ')). Commit or unstage them separately first."
    }

    foreach ($file in $CommitFiles) {
        if ([System.IO.Path]::IsPathRooted($file) -or $file -match '(^|[\\/])\.\.([\\/]|$)') {
            Stop-Workflow "Use a repository-relative path without '..': $file"
        }
        if (-not (Test-Path (Join-Path $packageRoot $file) -PathType Leaf)) {
            Stop-Workflow "Requested commit file does not exist under package root: $file"
        }
    }
}

foreach ($test in $TestPath) {
    if ([System.IO.Path]::IsPathRooted($test) -or $test -match '(^|[\\/])\.\.([\\/]|$)') {
        Stop-Workflow "Use a repository-relative test path without '..': $test"
    }
    if (-not (Test-Path (Join-Path $packageRoot $test) -PathType Leaf)) {
        Stop-Workflow "Test file does not exist under package root: $test"
    }
}

Write-Host "MysticOS Fix Loop" -ForegroundColor Green
Write-Host "Package    : $packageRoot"
Write-Host "Git root   : $gitRoot"
Write-Host "Git prefix : $gitPrefix"
Write-Host "Branch     : $branch"
Write-Host "Origin     : $origin"
Write-Host "Test files : $($TestPath -join ', ')"

$testArgs = @("vitest", "run") + $TestPath + @("--reporter=verbose")
Invoke-Native "Targeted Vitest tests" { & npx @testArgs }

if (-not $CommitAndPush) {
    Write-Host ""
    Write-Host "TESTS PASSED. No files were staged, committed, or pushed." -ForegroundColor Green
    Write-Host "Review the diff first. When ready, rerun with -CommitFiles and -CommitAndPush."
    exit 0
}

Invoke-Native "Git whitespace check for selected files" { & git diff --check -- $CommitFiles }

Write-Host ""
Write-Host "=== Stage explicitly selected files ===" -ForegroundColor Cyan
& git add -- $CommitFiles
if ($LASTEXITCODE -ne 0) {
    Stop-Workflow "git add failed."
}

Invoke-Native "Staged whitespace check" { & git diff --cached --check }

$stagedNow = @(& git diff --cached --name-only)
if ($LASTEXITCODE -ne 0) {
    Stop-Workflow "Could not inspect staged files."
}

# Git reports staged paths relative to the repository top-level, while the
# caller passes paths relative to ui/command-center. Compare normalized forms.
$expectedGitPaths = @(
    foreach ($file in $CommitFiles) {
        $normalized = ($file -replace "\\", "/") -replace "^\./", ""
        if ($gitPrefix) { "$gitPrefix$normalized" } else { $normalized }
    }
)
$unexpected = @($stagedNow | Where-Object { $_ -notin $expectedGitPaths })
$missing = @($expectedGitPaths | Where-Object { $_ -notin $stagedNow })
if ($unexpected.Count -gt 0 -or $missing.Count -gt 0) {
    Stop-Workflow "Staged-path validation failed. Unexpected: [$($unexpected -join ', ')]. Missing: [$($missing -join ', ')]. Nothing was committed."
}
if ($stagedNow.Count -eq 0) {
    Stop-Workflow "No staged changes found; refusing to create an empty commit."
}

Invoke-Native "Commit (repository hooks will run)" { & git commit -m $CommitMessage }
Invoke-Native "Push current branch" { & git push origin $branch }

Write-Host ""
Write-Host "=== Final Git state ===" -ForegroundColor Cyan
& git status -sb
if ($LASTEXITCODE -ne 0) {
    Stop-Workflow "Could not read final Git status."
}
& git log -1 --oneline
if ($LASTEXITCODE -ne 0) {
    Stop-Workflow "Could not read the final commit."
}

Write-Host ""
Write-Host "TEST, COMMIT, AND PUSH COMPLETED." -ForegroundColor Green
Write-Host "Unrelated working-tree changes were not staged by this script."
