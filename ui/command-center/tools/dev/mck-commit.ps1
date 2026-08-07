param(
    [Parameter(Mandatory=$true)]
    [string]$Message,

    [Parameter(Mandatory=$false)]
    [string[]]$Files
)


Write-Host ""
Write-Host "============================"
Write-Host "MCK COMMIT v2.0"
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
Write-Host "[CHECK] Git Changes"


$changes = git status --porcelain


if (-not $changes) {

    Write-Host "[INFO] Working Tree Clean"
    Write-Host "[PASS] Nothing To Commit"

    exit 0

}


Write-Host "[PASS] Changes Detected"



Write-Host ""
Write-Host "[STAGE] Git Add"


if ($Files) {

    foreach ($file in $Files) {
    git add $file
}

}
else {

    git add .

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


Write-Host "[PASS] Push Complete"



Write-Host ""
Write-Host "============================"
Write-Host "MCK COMMIT COMPLETE"
Write-Host "============================"

Write-Host ""
Write-Host "Message:"
Write-Host $Message