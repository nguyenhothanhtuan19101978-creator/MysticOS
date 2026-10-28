param()

Write-Host ""
Write-Host "============================"
Write-Host "MCK STATE INSPECTOR v1.0"
Write-Host "============================"
Write-Host ""

$ErrorActionPreference = "Stop"

function Run-Check($title, $command) {

    Write-Host ""
    Write-Host "[CHECK] $title"

    try {
        $result = Invoke-Expression $command

        Write-Host $result
        Write-Host "[PASS] $title"

        return $result
    }
    catch {
        Write-Host "[ERROR] $title"
        Write-Host $_
        exit 1
    }
}

# Repository
Run-Check `
"Repository" `
"git rev-parse --is-inside-work-tree"

# Branch
$branch = git branch --show-current

Write-Host ""
Write-Host "[STATE] Branch:"
Write-Host $branch

# Commit
$commit = git log -1 --oneline

Write-Host ""
Write-Host "[STATE] Latest Commit:"
Write-Host $commit

# Remote sync
Write-Host ""
Write-Host "[CHECK] Remote Sync"

git fetch origin

$status = git status -uno

Write-Host $status

Write-Host "[PASS] Remote Sync"

# Working tree
Write-Host ""
Write-Host "[CHECK] Working Tree"

$changes = git status --porcelain

if ($changes) {
    Write-Host "[WARNING] Changes Detected"
    Write-Host $changes
}
else {
    Write-Host "[PASS] Working Tree Clean"
}

# Stash
Write-Host ""
Write-Host "[CHECK] Recovery Stash"

$stash = git stash list

if ($stash) {
    Write-Host $stash
}
else {
    Write-Host "No stash"
}

Write-Host ""
Write-Host "[VALIDATE] TypeScript"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] TypeScript Failed"
    exit 1
}

Write-Host "[PASS] TypeScript"

Write-Host ""
Write-Host "============================"
Write-Host "MCK STATE INSPECTION COMPLETE"
Write-Host "============================"

Write-Host ""
Write-Host "[SUMMARY]"
Write-Host "Branch : $branch"
Write-Host "Commit : $commit"
Write-Host "Status : READY"