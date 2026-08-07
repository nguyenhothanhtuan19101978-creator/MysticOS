param(
    [string]$Branch = "mui-002-unified-core",
    [string]$RemoteName = "origin"
)

Write-Host "============================"
Write-Host "MCK CANONICAL SYNC ENGINE v1.1"
Write-Host "============================"

Write-Host ""

$currentBranch = git branch --show-current

Write-Host "[CURRENT]"
Write-Host $currentBranch

if ($currentBranch -ne $Branch) {
    Write-Host "[WARN] Expected branch: $Branch"
}

Write-Host ""

Write-Host "[FETCH]"
git fetch $RemoteName $Branch

if ($LASTEXITCODE -ne 0) {
    Write-Host "[FAIL] Fetch failed"
    exit 1
}

$localCommit = git rev-parse HEAD
$remoteCommit = git rev-parse "$RemoteName/$Branch"

if (-not $localCommit -or -not $remoteCommit) {
    Write-Host "[FAIL] Cannot resolve commit state"
    exit 1
}

Write-Host ""

Write-Host "[STATE]"
Write-Host "LOCAL : $localCommit"
Write-Host "REMOTE: $remoteCommit"

Write-Host ""

if ($localCommit -eq $remoteCommit) {

    Write-Host "[COMPARE]"
    Write-Host "Ahead : 0"
    Write-Host "Behind: 0"

    Write-Host ""
    Write-Host "[RESULT] SYNCHRONIZED"

}
else {

    $ahead = git rev-list --count "$RemoteName/$Branch..HEAD"
    $behind = git rev-list --count "HEAD..$RemoteName/$Branch"

    Write-Host "[COMPARE]"
    Write-Host "Ahead : $ahead"
    Write-Host "Behind: $behind"

    Write-Host ""

    if ($ahead -gt 0 -and $behind -eq 0) {

        Write-Host "[RESULT] LOCAL AHEAD"
        Write-Host "Action: Push recommended"

    }
    elseif ($ahead -eq 0 -and $behind -gt 0) {

        Write-Host "[RESULT] REMOTE AHEAD"
        Write-Host "Action: Pull recommended"

    }
    else {

        Write-Host "[RESULT] DIVERGED"
        Write-Host "Action: Recovery workflow required"

    }
}

Write-Host ""

$worktree = git status --porcelain

if ($worktree) {

    Write-Host "[WORKTREE] DIRTY"

}
else {

    Write-Host "[WORKTREE] CLEAN"

}

Write-Host ""
Write-Host "MCK CANONICAL SYNC ENGINE COMPLETE"