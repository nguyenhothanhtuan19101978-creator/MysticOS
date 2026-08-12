# ============================================================
# MCK-UI-FIX-002.2
# Temple Composition Deduplication
# ============================================================

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================================"
Write-Host "MCK-UI-FIX-002.2 COMPOSITION DEDUP"
Write-Host "============================================"


$file = "src\ui\temple\MysticTemple.tsx"


if(!(Test-Path $file)){
    throw "MysticTemple.tsx not found"
}


$content = Get-Content $file -Raw


Write-Host "[PATCH] Removing duplicated TempleLivingSpaceSurface"


# Remove outer duplicate LivingSpace wrapper
$content = $content -replace `
'<TempleLivingSpaceSurface\s+living=\{\s*MYSTICOS_TEMPLE_LIVING_SPACE\s*\}\s*>', `
''


$content = $content -replace `
'</TempleLivingSpaceSurface>', `
''


# Remove duplicate environment wrapper
$content = $content -replace `
'<TempleEnvironmentSurface\s+environment=\{\s*MYSTICOS_TEMPLE_ENVIRONMENT\s*\}\s*>', `
''


# Remove duplicate harmony wrapper
$content = $content -replace `
'<TempleHarmonySurface\s+harmony=\{\s*MYSTICOS_TEMPLE_HARMONY\s*\}\s*>', `
''


$content = $content -replace `
'</TempleEnvironmentSurface>', `
''


$content = $content -replace `
'</TempleHarmonySurface>', `
''



Set-Content `
    -Path $file `
    -Value $content `
    -Encoding UTF8



Write-Host ""
Write-Host "============================================"
Write-Host "MCK-UI-FIX-002.2 COMPLETE"
Write-Host "============================================"