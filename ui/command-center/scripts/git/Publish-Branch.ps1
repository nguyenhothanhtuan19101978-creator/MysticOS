
[CmdletBinding(DefaultParameterSetName = "CheckOnly")]
param(
    [Parameter(ParameterSetName = "CheckOnly")]
    [switch]$CheckOnly,

    [Parameter(Mandatory = $true, ParameterSetName = "Publish")]
    [switch]$Publish,

    [Parameter(Mandatory = $true, ParameterSetName = "Publish")]
    [ValidateNotNullOrEmpty()]
    [string]$CommitMessage,

    [Parameter(Mandatory = $true, ParameterSetName = "Publish")]
    [ValidateNotNullOrEmpty()]
    [string[]]$Files,

    [ValidateNotNullOrEmpty()]
    [string]$Remote = "origin"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

# ============================================================
# 0. COMMON FUNCTIONS
# ============================================================

function Write-Section {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Title
    )

    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host $Title -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
}


function Invoke-Git {
    param(
        [Parameter(Mandatory = $true)]
        [string[]]$GitArgs,

        [switch]$AllowNonZero
    )

    if ([string]::IsNullOrWhiteSpace($script:RepoRoot)) {
        throw "REPOSITORY_ROOT_NOT_INITIALIZED"
    }

    Write-Host ""
    Write-Host ("git " + ($GitArgs -join " ")) -ForegroundColor DarkGray

    # Windows PowerShell 5.1 can turn native stderr into
    # NativeCommandError. Temporarily use Continue so that
    # Git's actual exit code can be inspected safely.
    $previousErrorActionPreference = $ErrorActionPreference

    try {
        $ErrorActionPreference = "Continue"

        $output = @(& git @GitArgs 2>&1)
        $exitCode = $LASTEXITCODE
    }
    finally {
        $ErrorActionPreference = $previousErrorActionPreference
    }

    $lines = @(
        foreach ($item in $output) {
            if ($null -ne $item) {
                $item.ToString()
            }
        }
    )

    foreach ($line in $lines) {
        Write-Host $line
    }

    if ($exitCode -ne 0 -and -not $AllowNonZero) {
        throw "GIT_FAILED: exit code $exitCode; command: git $($GitArgs -join ' ')"
    }

    return [PSCustomObject]@{
        ExitCode = $exitCode
        Output   = $lines
    }
}


function Get-GitLastLine {
    param(
        [Parameter(Mandatory = $true)]
        $Result
    )

    if ($Result.Output.Count -eq 0) {
        return ""
    }

    return [string]($Result.Output | Select-Object -Last 1)
}

function Test-GitPathInsideRepository {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Path
    )

    $rootPrefix = $script:RepoRoot.TrimEnd(
        [System.IO.Path]::DirectorySeparatorChar,
        [System.IO.Path]::AltDirectorySeparatorChar
    ) + [System.IO.Path]::DirectorySeparatorChar

    return $Path.StartsWith(
        $rootPrefix,
        [System.StringComparison]::OrdinalIgnoreCase
    )
}

# ============================================================
# 1. LOCATE REPOSITORY SAFELY
# ============================================================

Write-Section "REPOSITORY DETECTION"

$location = Get-Location

if ($location.Provider.Name -ne "FileSystem") {
    throw "Run this script from a filesystem directory."
}

$currentDirectory = $location.ProviderPath

# Discover Git root using relative ASCII path.
$prefixOutput = @(& git rev-parse --show-cdup 2>&1)
$prefixExitCode = $LASTEXITCODE

if ($prefixExitCode -ne 0) {
    $details = ($prefixOutput | ForEach-Object {
        $_.ToString()
    }) -join "`n"

    throw "Unable to detect Git repository root. $details"
}

$relativeRoot = ($prefixOutput | ForEach-Object {
    $_.ToString()
}) -join ""

$relativeRoot = $relativeRoot.Trim()

if ([string]::IsNullOrWhiteSpace($relativeRoot)) {
    $script:RepoRoot = [System.IO.Path]::GetFullPath(
        $currentDirectory
    )
}
else {
    $script:RepoRoot = [System.IO.Path]::GetFullPath(
        (Join-Path $currentDirectory $relativeRoot)
    )
}

$script:RepoRoot = $script:RepoRoot.TrimEnd(
    [System.IO.Path]::DirectorySeparatorChar,
    [System.IO.Path]::AltDirectorySeparatorChar
)

if (-not (Test-Path -LiteralPath $script:RepoRoot -PathType Container)) {
    throw "Resolved Git repository root does not exist."
}

Write-Host "CURRENT_DIRECTORY=$currentDirectory"
Write-Host "REPOSITORY=$script:RepoRoot" -ForegroundColor Green

# Change working directory using PowerShell's Unicode-safe path handling.
Set-Location -LiteralPath $script:RepoRoot

# Verify repository without passing Unicode path to Git.
$insideOutput = @(& git rev-parse --is-inside-work-tree 2>&1)
$insideExitCode = $LASTEXITCODE

if (
    $insideExitCode -ne 0 -or
    ($insideOutput -join "").Trim() -ne "true"
) {
    throw "Resolved directory is not a valid Git working tree."
}

Write-Host "REPOSITORY_DETECTION=PASS" -ForegroundColor Green
Write-Host "GIT_WORKING_DIRECTORY=$((Get-Location).ProviderPath)"

# ============================================================
# 2. PRECHECK
# ============================================================

Write-Section "PRECHECK"

$branchResult = Invoke-Git -GitArgs @(
    "symbolic-ref",
    "--quiet",
    "--short",
    "HEAD"
)

$branch = (Get-GitLastLine -Result $branchResult).Trim()

if ([string]::IsNullOrWhiteSpace($branch)) {
    throw "DETACHED_HEAD_NOT_ALLOWED"
}

if ($branch -eq "main" -or $branch -eq "master") {
    throw "DIRECT_PUBLISH_FROM_MAIN_MASTER_BLOCKED"
}

Write-Host "BRANCH=$branch" -ForegroundColor Green

$headResult = Invoke-Git -GitArgs @(
    "rev-parse",
    "HEAD"
)

$localSha = (Get-GitLastLine -Result $headResult).Trim()

Write-Host "LOCAL_SHA=$localSha"

# Verify remote exists.
$remoteResult = Invoke-Git -GitArgs @(
    "remote",
    "get-url",
    $Remote
)

Write-Host "REMOTE=$Remote" -ForegroundColor Green

# ============================================================
# 3. VALIDATE
# ============================================================

Write-Section "VALIDATE"

Invoke-Git -GitArgs @(
    "diff",
    "--check"
) | Out-Null

Invoke-Git -GitArgs @(
    "diff",
    "--cached",
    "--check"
) | Out-Null

$statusResult = Invoke-Git -GitArgs @(
    "status",
    "--short"
)

Write-Host ""
Write-Host "WORKTREE_STATUS"

if ($statusResult.Output.Count -eq 0) {
    Write-Host "WORKTREE_CLEAN" -ForegroundColor Green
}
else {
    foreach ($line in $statusResult.Output) {
        Write-Host $line
    }
}

# ============================================================
# 4. CHECK ONLY
# ============================================================

if ($PSCmdlet.ParameterSetName -eq "CheckOnly") {

    Write-Section "CHECK ONLY COMPLETE"

    $stagedResult = Invoke-Git -GitArgs @(
        "diff",
        "--cached",
        "--name-only"
    )

    if ($stagedResult.Output.Count -eq 0) {
        Write-Host "STAGED_FILES=NONE"
    }
    else {
        Write-Host "STAGED_FILES:"
        foreach ($file in $stagedResult.Output) {
            Write-Host "  $file"
        }
    }

    Write-Host "MODE=CHECK_ONLY"
    Write-Host "NO_FILES_STAGED_BY_SCRIPT"
    Write-Host "NO_COMMIT_CREATED"
    Write-Host "NO_PUSH_PERFORMED"

    Invoke-Git -GitArgs @(
        "status",
        "-sb"
    ) | Out-Null

    Write-Host ""
    Write-Host "CHECK_ONLY=PASS" -ForegroundColor Green

    return
}

# ============================================================
# 5. PUBLISH SAFETY CHECKS
# ============================================================

Write-Section "PUBLISH SAFETY CHECKS"

# Refuse pre-existing staged changes.
$stagedCheck = Invoke-Git -GitArgs @(
    "diff",
    "--cached",
    "--quiet"
) -AllowNonZero

if ($stagedCheck.ExitCode -ne 0) {
    throw "INDEX_NOT_EMPTY: review or unstage existing staged changes first."
}

# Refuse unresolved merge conflicts.
$unmergedResult = Invoke-Git -GitArgs @(
    "diff",
    "--name-only",
    "--diff-filter=U"
)

if ($unmergedResult.Output.Count -gt 0) {
    throw "UNMERGED_FILES_FOUND: resolve conflicts first."
}

# Verify that the local branch has no unexpected upstream.
$upstreamResult = Invoke-Git -GitArgs @(
    "rev-parse",
    "--abbrev-ref",
    "--symbolic-full-name",
    "@{upstream}"
) -AllowNonZero

if ($upstreamResult.ExitCode -eq 0) {
    $upstream = (Get-GitLastLine -Result $upstreamResult).Trim()
    Write-Host "UPSTREAM=$upstream"

    $expectedUpstream = "$Remote/$branch"

    if ($upstream -ne $expectedUpstream) {
        throw "UPSTREAM_MISMATCH: expected $expectedUpstream; found $upstream"
    }
}
else {
    Write-Host "UPSTREAM=NOT_CONFIGURED" -ForegroundColor Yellow
}

# ============================================================
# 6. NORMALIZE AND VALIDATE FILE PATHS
# ============================================================

$normalizedFiles = @()

foreach ($file in $Files) {

    if ([string]::IsNullOrWhiteSpace($file)) {
        throw "EMPTY_FILE_PATH_NOT_ALLOWED"
    }

    if ([System.IO.Path]::IsPathRooted($file)) {
        throw "USE_REPOSITORY_RELATIVE_PATHS_ONLY: $file"
    }

    $normalized = $file.Replace("\", "/")

    if ($normalized.StartsWith("./")) {
        $normalized = $normalized.Substring(2)
    }

    if ($normalized -match '(^|/)\.\.(/|$)') {
        throw "PARENT_DIRECTORY_PATH_NOT_ALLOWED: $file"
    }

    if ([string]::IsNullOrWhiteSpace($normalized)) {
        throw "INVALID_FILE_PATH: $file"
    }

    $absolutePath = [System.IO.Path]::GetFullPath(
        (Join-Path $script:RepoRoot $normalized)
    )

    if (-not (Test-GitPathInsideRepository -Path $absolutePath)) {
        throw "FILE_OUTSIDE_REPOSITORY: $file"
    }

    # Allow existing files and tracked files deleted from worktree.
    $exists = Test-Path -LiteralPath $absolutePath -PathType Leaf

    if (-not $exists) {

        $trackedCheck = Invoke-Git -GitArgs @(
            "ls-files",
            "--error-unmatch",
            "--",
            $normalized
        ) -AllowNonZero

        if ($trackedCheck.ExitCode -ne 0) {
            throw "FILE_DOES_NOT_EXIST_AND_IS_NOT_TRACKED: $file"
        }
    }

    $normalizedFiles += $normalized
}

$uniqueFiles = @(
    $normalizedFiles | Sort-Object -Unique
)

if ($uniqueFiles.Count -ne $normalizedFiles.Count) {
    throw "DUPLICATE_FILE_PATHS_DETECTED"
}

$normalizedFiles = $uniqueFiles

Write-Host ""
Write-Host "FILES_TO_STAGE"

foreach ($file in $normalizedFiles) {
    Write-Host "  $file"
}

# ============================================================
# 7. STAGE EXPLICIT FILES ONLY
# ============================================================

Write-Section "STAGE"

$addArgs = @(
    "add",
    "--"
) + $normalizedFiles

Invoke-Git -GitArgs $addArgs | Out-Null

Invoke-Git -GitArgs @(
    "diff",
    "--cached",
    "--check"
) | Out-Null

$stagedResult = Invoke-Git -GitArgs @(
    "diff",
    "--cached",
    "--name-only"
)

$actualFiles = @(
    $stagedResult.Output |
    Where-Object {
        -not [string]::IsNullOrWhiteSpace($_)
    } |
    ForEach-Object {
        $_.Replace("\", "/")
    } |
    Sort-Object -Unique
)

$expectedFiles = @(
    $normalizedFiles | Sort-Object -Unique
)

$unexpected = @(
    $actualFiles | Where-Object {
        $expectedFiles -notcontains $_
    }
)

$missing = @(
    $expectedFiles | Where-Object {
        $actualFiles -notcontains $_
    }
)

if ($unexpected.Count -gt 0 -or $missing.Count -gt 0) {

    Write-Host "UNEXPECTED_STAGED_FILES:"
    $unexpected | ForEach-Object { Write-Host $_ }

    Write-Host "MISSING_STAGED_FILES:"
    $missing | ForEach-Object { Write-Host $_ }

    throw "STAGED_FILE_MISMATCH: inspect Git index."
}

Write-Host "STAGED_FILES_VERIFIED=PASS" -ForegroundColor Green

Invoke-Git -GitArgs @(
    "diff",
    "--cached",
    "--stat"
) | Out-Null

# ============================================================
# 8. REQUIRE NON-EMPTY COMMIT
# ============================================================

$cachedDiff = Invoke-Git -GitArgs @(
    "diff",
    "--cached",
    "--quiet"
) -AllowNonZero

if ($cachedDiff.ExitCode -eq 0) {
    throw "NOTHING_TO_COMMIT: staged changes are empty."
}

# ============================================================
# 9. COMMIT
# ============================================================

Write-Section "COMMIT"

Invoke-Git -GitArgs @(
    "commit",
    "-m",
    $CommitMessage
) | Out-Null

$headAfterCommit = Invoke-Git -GitArgs @(
    "rev-parse",
    "HEAD"
)

$localSha = (Get-GitLastLine -Result $headAfterCommit).Trim()

Write-Host "COMMIT_SHA=$localSha" -ForegroundColor Green
Write-Host "COMMIT_MESSAGE=$CommitMessage"

# ============================================================
# 10. PUSH
# ============================================================

Write-Section "PUSH"

Invoke-Git -GitArgs @(
    "push",
    "--set-upstream",
    $Remote,
    "HEAD"
) | Out-Null

# ============================================================
# 11. VERIFY REMOTE SHA
# ============================================================

Write-Section "REMOTE VERIFICATION"

$remoteRef = "refs/heads/$branch"

$remoteCheck = Invoke-Git -GitArgs @(
    "ls-remote",
    "--heads",
    $Remote,
    $remoteRef
)

$remoteSha = $null

foreach ($line in $remoteCheck.Output) {

    if ($line -match '^([0-9a-fA-F]{40,64})\s+') {
        $remoteSha = $Matches[1]
        break
    }
}

if ([string]::IsNullOrWhiteSpace($remoteSha)) {
    throw "REMOTE_BRANCH_NOT_FOUND_AFTER_PUSH"
}

Write-Host "LOCAL_SHA=$localSha"
Write-Host "REMOTE_SHA=$remoteSha"

if ($localSha -ne $remoteSha) {
    throw "LOCAL_REMOTE_SHA_MISMATCH"
}

Write-Host "REMOTE_VERIFICATION=PASS" -ForegroundColor Green

# ============================================================
# 12. FINAL STATUS
# ============================================================

Write-Section "FINAL STATUS"

Invoke-Git -GitArgs @(
    "status",
    "-sb"
) | Out-Null

$finalStatus = Invoke-Git -GitArgs @(
    "status",
    "--porcelain"
)

if ($finalStatus.Output.Count -eq 0) {
    Write-Host "WORKTREE_CLEAN=PASS" -ForegroundColor Green
}
else {
    Write-Host "WORKTREE_HAS_REMAINING_CHANGES" -ForegroundColor Yellow
    Write-Host "Only explicitly selected files were committed."
}

Write-Host ""

Write-Host "========================================" -ForegroundColor Green
Write-Host "PUBLISH_PROTOCOL=COMPLETED" -ForegroundColor Green
Write-Host "BRANCH=$branch"
Write-Host "COMMIT_SHA=$localSha"
Write-Host "REMOTE_SHA=$remoteSha"
Write-Host "========================================" -ForegroundColor Green
