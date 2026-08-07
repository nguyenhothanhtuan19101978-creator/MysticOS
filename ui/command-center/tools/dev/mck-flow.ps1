param(
    [Parameter(Mandatory=$true)]
    [string]$Message,

    [Parameter(Mandatory=$true)]
    [string]$Files
)

Write-Host ""
Write-Host "============================"
Write-Host "MCK AUTO FLOW"
Write-Host "============================"

Write-Host "[CHECK] Git Branch"

$branch = git branch --show-current

Write-Host "Branch:"
Write-Host $branch


Write-Host ""
Write-Host "[CHECK] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {
    Write-Host "[FAIL] TypeScript Failed"
    exit 1
}

Write-Host "[PASS] TypeScript Passed"


Write-Host ""
Write-Host "[STAGE] Git Add"

git add $Files

if ($LASTEXITCODE -ne 0) {
    Write-Host "[FAIL] Git Add Failed"
    exit 1
}

Write-Host "[PASS] Files Staged"


Write-Host ""
Write-Host "[COMMIT]"

git commit -m $Message

if ($LASTEXITCODE -ne 0) {
    Write-Host "[FAIL] Commit Failed"
    exit 1
}

Write-Host "[PASS] Commit Created"


Write-Host ""
Write-Host "[PUSH]"

git push

if ($LASTEXITCODE -ne 0) {
    Write-Host "[FAIL] Push Failed"
    exit 1
}

Write-Host "[PASS] Push Complete"

Write-Host ""
Write-Host "MCK AUTO FLOW COMPLETE"