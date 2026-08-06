param(
    [Parameter(Mandatory=$true)]
    [string]$Message,

    [Parameter(Mandatory=$true)]
    [string[]]$Files
)

$ErrorActionPreference="Stop"


Write-Host "🜁 MCK Validation Start"


foreach ($file in $Files) {

    if (!(Test-Path $file)) {

        Write-Host "❌ File not found: $file"
        exit 1

    }

    git add $file

}


Write-Host "🔍 TypeScript Check"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ TypeScript Failed"
    exit 1
}


Write-Host "🏗 Build Verification"

npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build Failed"
    exit 1
}


Write-Host "📦 Commit"

git commit -m $Message


if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Commit Failed"
    exit 1
}


Write-Host "🚀 Push"

git push


Write-Host "✅ MCK Completed"