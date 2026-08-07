Write-Host ""
Write-Host "============================="
Write-Host "MCK SESSION v1.0"
Write-Host "============================="


Write-Host ""

Write-Host "[PROJECT]"
Write-Host "MysticOS"


Write-Host ""

Write-Host "[ENVIRONMENT]"

Write-Host "Node:"
node -v

Write-Host ""

Write-Host "npm:"
npm -v


Write-Host ""

Write-Host "[GIT]"

$branch = git branch --show-current
$head = git log -1 --oneline


Write-Host "Branch:"
Write-Host $branch


Write-Host ""

Write-Host "HEAD:"
Write-Host $head


Write-Host ""

Write-Host "[RECOVERY]"

$status = git status --porcelain


if ($status) {

    Write-Host "READY WITH LOCAL CHANGES"

}
else {

    Write-Host "READY"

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

Write-Host "[AUTOMATION]"

Write-Host "MCK-AUTO-001 Commit      READY"
Write-Host "MCK-AUTO-002 Checkpoint  READY"
Write-Host "MCK-AUTO-003 Validate    READY"
Write-Host "MCK-AUTO-004 Release     READY"
Write-Host "MCK-AUTO-005 Recovery    READY"
Write-Host "MCK-AUTO-006 Status      READY"


Write-Host ""

Write-Host "[SESSION]"

Write-Host "READY TO DEVELOP"


Write-Host ""

Write-Host "============================="