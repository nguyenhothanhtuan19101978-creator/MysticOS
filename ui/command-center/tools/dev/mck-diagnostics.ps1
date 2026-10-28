param()

$ErrorActionPreference = "Continue"

Write-Host ""
Write-Host "============================="
Write-Host "MCK DIAGNOSTICS v1.0"
Write-Host "============================="
Write-Host ""

Write-Host "[PROJECT]"
Write-Host "MysticOS"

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
Write-Host "[WORKTREE]"

$status = git status --short

if ($status) {
    Write-Host "MODIFIED"
}
else {
    Write-Host "CLEAN"
}


Write-Host ""
Write-Host "[ENVIRONMENT]"

Write-Host "Node:"
node -v

Write-Host "npm:"
npm -v


Write-Host ""
Write-Host "[VALIDATION]"

npx tsc --noEmit

if ($LASTEXITCODE -eq 0) {

    Write-Host "[PASS] TypeScript"

}
else {

    Write-Host "[ERROR] TypeScript Failed"

}


Write-Host ""
Write-Host "[BUILD]"

npm run build

if ($LASTEXITCODE -eq 0) {

    Write-Host "[PASS] Build"

}
else {

    Write-Host "[ERROR] Build Failed"

}


Write-Host ""
Write-Host "============================="
Write-Host "MCK DIAGNOSTICS COMPLETE"
Write-Host "============================="