Write-Host ""
Write-Host "============================="
Write-Host "MCK STATUS v1.0"
Write-Host "============================="


Write-Host ""

Write-Host "[PROJECT]"
Write-Host "MysticOS"


Write-Host ""

Write-Host "[GIT]"

$branch = git branch --show-current
$head = git log -1 --oneline
$status = git status --porcelain


Write-Host "Branch:"
Write-Host $branch

Write-Host ""

Write-Host "HEAD:"
Write-Host $head


Write-Host ""

Write-Host "[WORKTREE]"

if ($status) {

    Write-Host "MODIFIED"

}
else {

    Write-Host "CLEAN"

}


Write-Host ""

Write-Host "[VALIDATION]"

npx tsc --noEmit

if ($LASTEXITCODE -eq 0) {

    Write-Host "TypeScript: PASS"

}
else {

    Write-Host "TypeScript: FAIL"

}


Write-Host ""

Write-Host "[BUILD]"

npm run build

if ($LASTEXITCODE -eq 0) {

    Write-Host "Build: PASS"

}
else {

    Write-Host "Build: FAIL"

}


Write-Host ""

Write-Host "[AUTOMATION]"

Write-Host "MCK-AUTO-001 Commit      READY"
Write-Host "MCK-AUTO-002 Checkpoint  READY"
Write-Host "MCK-AUTO-003 Validate    READY"
Write-Host "MCK-AUTO-004 Release     READY"
Write-Host "MCK-AUTO-005 Recovery    READY"


Write-Host ""

Write-Host "[STATUS]"
Write-Host "SYSTEM READY"


Write-Host ""

Write-Host "============================="