Write-Host ""
Write-Host "============================="
Write-Host "MCK VALIDATION v1.0"
Write-Host "============================="

$failed = $false


Write-Host ""
Write-Host "[CHECK] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] TypeScript Failed"
    $failed = $true
}
else {
    Write-Host "[PASS] TypeScript Passed"
}


Write-Host ""
Write-Host "[CHECK] Git Status"

$status = git status --porcelain

if ($status) {
    Write-Host "[INFO] Working Tree Modified"
}
else {
    Write-Host "[PASS] Working Tree Clean"
}


Write-Host ""
Write-Host "[CHECK] Build Validation"

npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Build Failed"
    $failed = $true
}
else {
    Write-Host "[PASS] Build Passed"
}


Write-Host ""
Write-Host "============================="

if ($failed) {

    Write-Host "MCK VALIDATION FAILED"
    exit 1

}
else {

    Write-Host "MCK VALIDATION READY"
}

Write-Host "============================="