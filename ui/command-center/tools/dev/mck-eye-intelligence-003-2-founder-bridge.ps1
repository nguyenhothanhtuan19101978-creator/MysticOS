# ==========================================================
# MCK-EYE-INTELLIGENCE-003.2
# FOUNDER INTELLIGENCE BRIDGE
# ==========================================================

Write-Host ""
Write-Host "======================================" -ForegroundColor Cyan
Write-Host "MCK-EYE-INTELLIGENCE-003.2" -ForegroundColor Cyan
Write-Host "FOUNDER INTELLIGENCE BRIDGE" -ForegroundColor Cyan
Write-Host "======================================"
Write-Host ""

$Root = Get-Location

$FounderCore =
"src/core/intelligence/founder"

$Tests =
"src/core/intelligence/founder/__tests__"

Write-Host "[1/4] TypeScript validation..." -ForegroundColor Yellow

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {
    throw "TypeScript validation failed"
}


Write-Host ""
Write-Host "[2/4] Creating founder intelligence structure..." -ForegroundColor Yellow


if (!(Test-Path $FounderCore)) {

    New-Item `
        -ItemType Directory `
        -Path $FounderCore `
        | Out-Null

}


if (!(Test-Path $Tests)) {

    New-Item `
        -ItemType Directory `
        -Path $Tests `
        | Out-Null

}


$Files = @(

"FounderIntelligenceSignal.ts",

"FounderEyeBridge.ts",

"FounderDecisionMemory.ts",

"__tests__/FounderEyeBridge.test.ts"

)


foreach($file in $Files){

    $path = Join-Path $FounderCore $file

    if(!(Test-Path $path)){

        New-Item `
            -ItemType File `
            -Path $path `
            | Out-Null

        Write-Host "Created $path"

    }

}


Write-Host ""
Write-Host "[3/4] Founder bridge tests..." -ForegroundColor Yellow


npx vitest run `
src/core/intelligence/founder/__tests__/FounderEyeBridge.test.ts


if ($LASTEXITCODE -ne 0){

    throw "MCK-EYE-INTELLIGENCE-003.2 tests failed"

}


Write-Host ""
Write-Host "[4/4] COMPLETE" -ForegroundColor Green

Write-Host ""
Write-Host "======================================"
Write-Host "MCK-EYE-INTELLIGENCE-003.2"
Write-Host "FOUNDER INTELLIGENCE BRIDGE COMPLETE"
Write-Host "======================================"