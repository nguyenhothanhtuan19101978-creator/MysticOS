# MCK-UI Reality Layer Boundary Fix
# Purpose:
# - Separate Reality 3D render layer from Temple surface layer
# - Preserve TempleShell architecture
# - Validate TypeScript and Build

Write-Host ""
Write-Host "=== MCK-UI-REALITY-LAYER-BOUNDARY-FIX ==="
Write-Host ""

$root = "src/ui"

$realityFile = "$root/mystic-space/layout/SpatialRealitySurface.tsx"
$templeFile = "$root/temple/components/TempleShell.tsx"

Write-Host "[1/4] Updating Reality Surface Layer"

$realityContent = Get-Content $realityFile -Raw

$realityContent = $realityContent `
    -replace 'position:\s*"absolute",\s*inset:\s*0', @'
position: "absolute",
                inset: 0,
                zIndex: 0,
                pointerEvents: "none",
                overflow: "hidden"
'@

Set-Content `
    -Path $realityFile `
    -Value $realityContent `
    -Encoding utf8


Write-Host "[2/4] Updating Temple Shell Layer Isolation"

$templeContent = Get-Content $templeFile -Raw

$templeContent = $templeContent `
    -replace 'position:\s*"relative",', @'
position: "relative",

                zIndex: 10,

                isolation: "isolate",
'@

Set-Content `
    -Path $templeFile `
    -Value $templeContent `
    -Encoding utf8


Write-Host "[3/4] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {
    Write-Host "TypeScript validation failed"
    exit 1
}


Write-Host "[4/4] Build Validation"

npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed"
    exit 1
}


Write-Host ""
Write-Host "=== MCK-UI REALITY LAYER BOUNDARY FIX COMPLETE ==="
Write-Host ""