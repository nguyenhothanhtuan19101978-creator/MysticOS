Write-Host ""
Write-Host "=== MCK-UI-REALITY-LAYER-BOUNDARY-FIX-V2 ==="
Write-Host ""

$realityFile = "src/ui/mystic-space/layout/SpatialRealitySurface.tsx"
$templeFile  = "src/ui/temple/components/TempleShell.tsx"

Write-Host "[1/4] Patch Reality Layer"

$reality = Get-Content $realityFile -Raw

if ($reality -notmatch "zIndex:\s*0") {

    $reality = $reality -replace `
        'position:\s*"absolute",\s*inset:\s*0', `
        'position: "absolute",
                inset: 0,
                zIndex: 0,
                pointerEvents: "none",
                overflow: "hidden"'

    Set-Content $realityFile $reality -Encoding utf8
}

Write-Host "[2/4] Patch Temple Root Layer"

$temple = Get-Content $templeFile -Raw

if ($temple -notmatch 'data-temple-shell="living-space"[\s\S]{0,300}zIndex:\s*10') {

    $temple = $temple -replace `
        'position:\s*"relative",\s*\r?\n\s*width:', `
        'position: "relative",

                zIndex: 10,

                isolation: "isolate",

                width:'
}

Set-Content $templeFile $temple -Encoding utf8

Write-Host "[3/4] TypeScript Check"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {
    Write-Host "TypeScript failed"
    exit 1
}

Write-Host "[4/4] Build Check"

npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed"
    exit 1
}

Write-Host ""
Write-Host "=== COMPLETE ==="