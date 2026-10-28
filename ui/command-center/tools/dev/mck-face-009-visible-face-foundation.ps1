$ErrorActionPreference = "Stop"

$root = Get-Location

Write-Host ""
Write-Host "=== MCK-FACE-009 — Visible Face Foundation ==="
Write-Host ""

Write-Host "[1/5] Verify App boundary..."

$app = Join-Path $root "src/App.tsx"

if (!(Test-Path $app)) {
    throw "src/App.tsx not found."
}

$appContent = Get-Content $app -Raw

if ($appContent -notmatch "FaceVisualCompositionSurface") {
    throw "App.tsx is not bound to FaceVisualCompositionSurface."
}

Write-Host "PASS - App -> FaceVisualCompositionSurface"

Write-Host ""
Write-Host "[2/5] Verify Face composition..."

$composition = Join-Path `
    $root `
    "src/ui/face/composition/integration/ui/FaceVisualCompositionSurface.tsx"

if (!(Test-Path $composition)) {
    throw "FaceVisualCompositionSurface.tsx not found."
}

$compositionContent = Get-Content $composition -Raw

foreach ($layer in @(
    "IDENTITY",
    "WORLD",
    "PRESENCE",
    "STATUS"
)) {
    if ($compositionContent -notmatch $layer) {
        throw "Face layer missing: $layer"
    }

    Write-Host "PASS - $layer"
}

Write-Host ""
Write-Host "[3/5] Verify World boundary..."

$world = Join-Path `
    $root `
    "src/ui/face/world/FaceWorldSurface.tsx"

if (!(Test-Path $world)) {
    throw "FaceWorldSurface.tsx not found."
}

$worldContent = Get-Content $world -Raw

if ($worldContent -notmatch 'data-world-surface="LIVING_WORLD"') {
    throw "World surface is not bound to LIVING_WORLD."
}

if ($worldContent -notmatch 'data-constitution-boundary="preserved"') {
    throw "World constitution boundary is not preserved."
}

Write-Host "PASS - WORLD -> LIVING_WORLD"

Write-Host ""
Write-Host "[4/5] Verify composition contract..."

$contract = Join-Path `
    $root `
    "src/ui/face/composition/contracts/FaceVisualCompositionContract.ts"

if (!(Test-Path $contract)) {
    throw "FaceVisualCompositionContract.ts not found."
}

$contractContent = Get-Content $contract -Raw

if ($contractContent -notmatch 'worldIsPrimary:\s*true') {
    throw "World primary rule missing."
}

if ($contractContent -notmatch 'constitutionBoundary:\s*"preserved"') {
    throw "Composition constitution boundary is not preserved."
}

Write-Host "PASS - World primary"
Write-Host "PASS - Constitution preserved"

Write-Host ""
Write-Host "[5/5] Build..."

npm run build

if ($LASTEXITCODE -ne 0) {
    throw "Build failed."
}

Write-Host ""
Write-Host "========================================"
Write-Host "MCK-FACE-009 PASS"
Write-Host "Visible Face Foundation verified."
Write-Host "========================================"
Write-Host ""
