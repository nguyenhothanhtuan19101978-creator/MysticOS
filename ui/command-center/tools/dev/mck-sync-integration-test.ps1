Write-Host "============================"
Write-Host "MCK SYNC INTEGRATION TEST v1.0"
Write-Host "============================"

Write-Host ""

$branch = git branch --show-current

Write-Host "[BRANCH]"
Write-Host $branch

Write-Host ""

Write-Host "[TEST 1] Sync Detector"

$head = git rev-parse HEAD

if (-not $head) {
    Write-Host "[FAIL] Cannot detect HEAD"
    exit 1
}

Write-Host "[PASS] HEAD detected"
Write-Host $head


Write-Host ""

Write-Host "[TEST 2] Remote Alignment"

git fetch origin $branch

$remote = git rev-parse "origin/$branch"

if ($head -eq $remote) {

    Write-Host "[PASS] Local equals remote"

}
else {

    Write-Host "[WARN] Local and remote differ"

}


Write-Host ""

Write-Host "[TEST 3] Worktree Safety"

$dirty = git status --porcelain

if ($dirty) {

    Write-Host "[WARN] Worktree dirty"

}
else {

    Write-Host "[PASS] Worktree clean"

}


Write-Host ""

Write-Host "[TEST 4] Automation Components"

$files = @(
    "tools/dev/mck-sync.ps1",
    "tools/dev/mck-sync-backup.ps1",
    "tools/dev/mck-sync-engine.ps1",
    "tools/dev/mck-sync-replay.ps1",
    "tools/dev/mck-sync-governance.ps1"
)

foreach ($file in $files) {

    if (Test-Path $file) {

        Write-Host "[PASS] $file"

    }
    else {

        Write-Host "[FAIL] Missing $file"
        exit 1

    }
}


Write-Host ""

Write-Host "[RESULT]"
Write-Host "MCK-AUTO-018 INTEGRATION PASS"

Write-Host ""
Write-Host "MCK SYNC INTEGRATION TEST COMPLETE"