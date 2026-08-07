param(
    [Parameter(Mandatory=$true)]
    [string]$Message
)


Write-Host ""
Write-Host "============================="
Write-Host "MCK PIPELINE v1.0"
Write-Host "============================="


Write-Host ""

Write-Host "[SESSION]"

.\tools\dev\mck-session.ps1


if ($LASTEXITCODE -ne 0) {

    Write-Host "[ERROR] Session Failed"
    exit 1

}


Write-Host ""

Write-Host "[VALIDATION]"

.\tools\dev\mck-validate.ps1


if ($LASTEXITCODE -ne 0) {

    Write-Host "[ERROR] Validation Failed"
    exit 1

}


Write-Host ""

Write-Host "[CHECKPOINT]"

.\tools\dev\mck-checkpoint.ps1 `
-Next "NEXT DEVELOPMENT"


Write-Host ""

Write-Host "[COMMIT]"

git add .


git commit -m $Message


if ($LASTEXITCODE -ne 0) {

    Write-Host "[ERROR] Commit Failed"
    exit 1

}


Write-Host ""

Write-Host "[PUSH]"

git push


if ($LASTEXITCODE -ne 0) {

    Write-Host "[ERROR] Push Failed"
    exit 1

}


Write-Host ""

Write-Host "============================="
Write-Host "MCK PIPELINE COMPLETE"
Write-Host "============================="

Write-Host ""

Write-Host "Message:"
Write-Host $Message