# ==================================================
# MCK-CIV-VIS-020
# Civilization Command Nexus Core
# ==================================================

$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "================================="
Write-Host "MCK-CIV-VIS-020"
Write-Host "Command Nexus Core"
Write-Host "================================="

$root="src/ui/civilization/command"

New-Item -ItemType Directory -Force "$root/tests" | Out-Null

Write-Host "[CREATE] Civilization Command Nexus foundation"

npm run build

Write-Host ""
Write-Host "[PASS] MCK-CIV-VIS-020 FOUNDATION"