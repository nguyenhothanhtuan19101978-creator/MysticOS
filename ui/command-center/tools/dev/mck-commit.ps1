param(
    [Parameter(Mandatory=$true)]
    [string]$Message,

    [Parameter(Mandatory=$true)]
    [string[]]$Files
)

Write-Host ""
Write-Host "[MCK] Commit Automation v1.0"
Write-Host "============================"

Write-Host ""
Write-Host "[CHECK] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] TypeScript Failed"
    exit 1
}

Write-Host "[PASS] TypeScript Passed"

Write-Host ""
Write-Host "[STAGE] Git Add"

foreach ($file in $Files) {
    git add $file
}

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Git Add Failed"
    exit 1
}

Write-Host "[PASS] Files Staged"

Write-Host ""
Write-Host "[COMMIT] Creating Commit"

git commit -m $Message

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Commit Failed"
    exit 1
}

Write-Host "[PASS] Commit Created"

Write-Host ""
Write-Host "[PUSH] Git Push"

git push

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Push Failed"
    exit 1
}

Write-Host ""
Write-Host "============================"
Write-Host "MCK DELIVERY COMPLETE"
Write-Host "Message:"
Write-Host $Message
Write-Host "============================"