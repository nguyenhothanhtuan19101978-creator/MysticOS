param(
    [string]$Branch = "mui-002-unified-core",
    [string]$Remote = "origin"
)

Write-Host "============================"
Write-Host "MCK SYNC DETECTOR v1.0"
Write-Host "============================"

Write-Host ""

$currentBranch = git branch --show-current

Write-Host "[BRANCH]"
Write-Host $currentBranch

if ($currentBranch -ne $Branch) {
    Write-Host "[WARN] Expected branch: $Branch"
}

Write-Host ""

Write-Host "[STATUS]"
git status --short

Write-Host ""

Write-Host "[REMOTE SYNC]"
git fetch $Remote $Branch

$local = git rev-parse HEAD
$remote = git rev-parse "$Remote/$Branch"

Write-Host "LOCAL : $local"
Write-Host "REMOTE: $remote"

Write-Host ""

if ($local -eq $remote) {
    Write-Host "[SYNC] Local equals remote"
}
else {
    $ahead = git rev-list --count "$Remote/$Branch..HEAD"
    $behind = git rev-list --count "HEAD..$Remote/$Branch"

    Write-Host "[DIVERGENCE]"
    Write-Host "Ahead : $ahead"
    Write-Host "Behind: $behind"
}

Write-Host ""

$dirty = git status --porcelain

if ($dirty) {
    Write-Host "[WORKTREE] DIRTY"
}
else {
    Write-Host "[WORKTREE] CLEAN"
}

Write-Host ""
Write-Host "MCK SYNC DETECTOR COMPLETE"