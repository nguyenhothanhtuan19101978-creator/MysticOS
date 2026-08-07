param(
    [Parameter(Mandatory=$true)]
    [string]$CommitHash
)

Write-Host "============================"
Write-Host "MCK COMMIT REPLAY ENGINE v1.0"
Write-Host "============================"

Write-Host ""

$currentBranch = git branch --show-current

Write-Host "[CURRENT BRANCH]"
Write-Host $currentBranch

Write-Host ""

Write-Host "[VALIDATE COMMIT]"

$commitExists = git cat-file -t $CommitHash 2>$null

if ($commitExists -ne "commit") {
    Write-Host "[FAIL] Commit not found:"
    Write-Host $CommitHash
    exit 1
}

Write-Host "[PASS] Commit exists"
$currentCommit = git rev-parse HEAD

$contains = git merge-base --is-ancestor $CommitHash HEAD

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "[STOP] Commit already exists in current history"
    Write-Host "No replay required"
    exit 0
}
Write-Host ""

Write-Host "[WORKTREE CHECK]"

$dirty = git status --porcelain

if ($dirty) {
    Write-Host "[FAIL] Working tree is dirty"
    Write-Host "Commit or stash changes before replay"
    exit 1
}

Write-Host "[PASS] Working tree clean"

Write-Host ""

Write-Host "[REPLAY]"
Write-Host "Cherry-picking:"
Write-Host $CommitHash

git cherry-pick $CommitHash

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "[FAIL] Cherry-pick conflict"
    Write-Host "Manual resolution required"
    exit 1
}

Write-Host ""

$newHead = git rev-parse HEAD

Write-Host "[VERIFY]"
Write-Host "New HEAD:"
Write-Host $newHead

Write-Host ""

Write-Host "[PASS] Commit Replay Complete"

Write-Host ""
Write-Host "MCK COMMIT REPLAY ENGINE COMPLETE"