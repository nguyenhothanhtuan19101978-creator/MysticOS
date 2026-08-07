param(
    [switch]$Force
)

Write-Host ""
Write-Host "============================"
Write-Host "MCK RECOVERY AUTOMATION v1.0"
Write-Host "============================"
Write-Host ""

$ErrorActionPreference = "Stop"

function Check-Step($name, $command) {
    Write-Host "[CHECK] $name"

    try {
        Invoke-Expression $command

        if ($LASTEXITCODE -ne 0) {
            throw "$name failed"
        }

        Write-Host "[PASS] $name"
    }
    catch {
        Write-Host "[ERROR] $name"
        Write-Host $_
        exit 1
    }
}

# Repository check
Check-Step `
"Git Repository" `
"git rev-parse --is-inside-work-tree"

# Branch check
$branch = git branch --show-current

Write-Host ""
Write-Host "[INFO] Current Branch:"
Write-Host $branch

if ($branch -ne "mui-002-unified-core") {
    Write-Host "[ERROR] Wrong branch"
    Write-Host "[INFO] Expected: mui-002-unified-core"
    exit 1
}

Write-Host "[PASS] Branch Validation"

# Remote sync
Write-Host ""
Write-Host "[SYNC] Fetch Remote"

git fetch origin

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Fetch failed"
    exit 1
}

Write-Host "[PASS] Remote Fetch"

# Working tree
$status = git status --porcelain

if ($status) {

    Write-Host ""
    Write-Host "[WARNING] Working tree contains changes"

    if (-not $Force) {
        Write-Host "[STOP] Use -Force to continue"
        exit 1
    }

    Write-Host "[RECOVERY] Stashing changes"

    git stash push -u -m "MCK recovery checkpoint"

    Write-Host "[PASS] Temporary recovery stash created"
}
else {
    Write-Host "[PASS] Working Tree Clean"
}

# Validation
Write-Host ""
Write-Host "[VALIDATE] TypeScript"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] TypeScript Validation Failed"
    exit 1
}

Write-Host "[PASS] TypeScript Validation"

# Report
Write-Host ""
Write-Host "============================"
Write-Host "MCK RECOVERY COMPLETE"
Write-Host "============================"

Write-Host ""
Write-Host "[STATE]"
git status

Write-Host ""
Write-Host "[COMMIT]"
git log -1 --oneline