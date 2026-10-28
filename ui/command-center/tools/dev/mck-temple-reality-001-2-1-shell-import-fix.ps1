# ============================================================
# MCK-TEMPLE-REALITY-001.2.1
# Temple Visual Shell Import Fix
# ============================================================

Write-Host ""
Write-Host "=== MCK-TEMPLE-REALITY-001.2.1 ==="
Write-Host "Temple Visual Shell Import Fix"
Write-Host ""

$file="src/ui/mystic-space/temple/shell/MysticTempleShell.tsx"


(Get-Content $file) `
-replace 'from "./MysticTempleCore";','from "./components/MysticTempleCore";' `
-replace 'from "./MysticTempleHall";','from "./components/MysticTempleHall";' `
| Set-Content $file


Write-Host "[1/2] Import Path Fixed"


Write-Host "[2/2] Build Validation"

$env:NODE_OPTIONS="--max-old-space-size=4096"

npm run build


if($LASTEXITCODE -ne 0){

Write-Host ""
Write-Host "BUILD FAILED"
exit 1

}


Write-Host ""
Write-Host "=== MCK-TEMPLE-REALITY-001.2.1 COMPLETE ==="