# Runtime Facade Refactor Migration
# A1-R1

$runtimePath = "src/core/runtime"

Write-Host "=== MysticOS Runtime Refactor A1-R1 ==="

# Verify backup
if (!(Test-Path "$runtimePath/RuntimeService.backup.ts")) {
    throw "Missing RuntimeService.backup.ts"
}

Write-Host "[OK] Backup detected"

# Create migration folder marker
New-Item -ItemType Directory `
    -Force `
    -Path "$runtimePath/refactor-backup" | Out-Null


Copy-Item `
    "$runtimePath/RuntimeService.ts" `
    "$runtimePath/refactor-backup/RuntimeService.before-refactor.ts" `
    -Force


Write-Host "[OK] Current RuntimeService snapshot saved"

Write-Host ""
Write-Host "NEXT STEP:"
Write-Host "Generate RuntimeLifecycleManager"
Write-Host "Generate RuntimeHealingManager"
Write-Host "Generate RuntimeDiagnosticsManager"
Write-Host "Replace RuntimeService facade"
