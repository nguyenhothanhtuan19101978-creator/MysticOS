# ==========================================
# MCK GUARDIAN v1.0
# Development Safety Gate
# ==========================================

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================="
Write-Host "MCK GUARDIAN v1.0"
Write-Host "============================="
Write-Host ""

Write-Host "[CHECK] Project"

Write-Host "MysticOS"

Write-Host ""

# ------------------------------------------
# Environment
# ------------------------------------------

Write-Host "[CHECK] Environment"

Write-Host "Node:"
node -v

Write-Host "npm:"
npm -v

Write-Host ""

# ------------------------------------------
# Git
# ------------------------------------------

Write-Host "[CHECK] Git State"

$Branch = git branch --show-current

Write-Host "Branch:"
Write-Host $Branch

if ($Branch -ne "mui-002-unified-core") {

    Write-Host "[ERROR] Invalid Branch"
    exit 1
}

Write-Host "[PASS] Branch Valid"

Write-Host ""

# ------------------------------------------
# TypeScript
# ------------------------------------------

Write-Host "[CHECK] TypeScript"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {

    Write-Host "[ERROR] TypeScript Failed"
    exit 1
}

Write-Host "[PASS] TypeScript"

Write-Host ""

# ------------------------------------------
# Build
# ------------------------------------------

Write-Host "[CHECK] Build"

npm run build

if ($LASTEXITCODE -ne 0) {

    Write-Host "[ERROR] Build Failed"
    exit 1
}

Write-Host "[PASS] Build"

Write-Host ""

# ------------------------------------------
# Hygiene
# ------------------------------------------

Write-Host "[CHECK] Hygiene"

powershell `
-ExecutionPolicy Bypass `
-File tools/dev/mck-hygiene.ps1

if ($LASTEXITCODE -ne 0) {

    Write-Host "[ERROR] Hygiene Failed"
    exit 1
}

Write-Host "[PASS] Hygiene"

Write-Host ""

# ------------------------------------------
# Complete
# ------------------------------------------

Write-Host "============================="
Write-Host "MCK GUARDIAN READY"
Write-Host "============================="

exit 0