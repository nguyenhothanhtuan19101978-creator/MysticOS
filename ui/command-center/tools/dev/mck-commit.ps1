param(
    [Parameter(Mandatory=$true)]
    [string]$Message,

    [Parameter(Mandatory=$true)]
    [string[]]$Files
)

Write-Host "🜁 MCK Commit Automation v1.0"
Write-Host "============================="

Write-Host ""
Write-Host "🔍 TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ TypeScript Failed"
    exit 1
}

Write-Host "✅ TypeScript PASS"

Write-Host ""
Write-Host "📦 Git Add"

foreach ($file in $Files) {
    git add $file
}

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Git Add Failed"
    exit 1
}

Write-Host "✅ Files staged"

Write-Host ""
Write-Host "📝 Commit"

git commit -m $Message

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Commit Failed"
    exit 1
}

Write-Host "✅ Commit created"

Write-Host ""
Write-Host "🚀 Push"

git push

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Push Failed"
    exit 1
}

Write-Host ""
Write-Host "================================="
Write-Host "🜁 MCK DELIVERY COMPLETE"
Write-Host "Message:"
Write-Host $Message
Write-Host "================================="