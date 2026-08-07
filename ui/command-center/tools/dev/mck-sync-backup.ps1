param(
    [string]$Prefix = "mck-backup"
)

Write-Host "============================"
Write-Host "MCK SYNC BACKUP v1.0"
Write-Host "============================"

$currentBranch = git branch --show-current

if (-not $currentBranch) {
    Write-Host "[FAIL] Cannot detect current branch"
    exit 1
}

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"

$backupBranch = "$Prefix-$currentBranch-$timestamp"

Write-Host ""
Write-Host "[CURRENT]"
Write-Host $currentBranch

Write-Host ""
Write-Host "[BACKUP]"
Write-Host $backupBranch

git branch $backupBranch

if ($LASTEXITCODE -ne 0) {
    Write-Host "[FAIL] Backup branch creation failed"
    exit 1
}

$exists = git branch --list $backupBranch

if ($exists) {
    Write-Host ""
    Write-Host "[PASS] Backup Created"
    Write-Host $backupBranch
}
else {
    Write-Host "[FAIL] Backup Verification Failed"
    exit 1
}

Write-Host ""
Write-Host "MCK SYNC BACKUP COMPLETE"