# ==========================================================
# MCK-EYE-INTELLIGENCE-003.3
# FOUNDER INTELLIGENCE AGGREGATION ENGINE
# ==========================================================

Write-Host ""
Write-Host "======================================" -ForegroundColor Cyan
Write-Host "MCK-EYE-INTELLIGENCE-003.3" -ForegroundColor Cyan
Write-Host "FOUNDER INTELLIGENCE AGGREGATION ENGINE" -ForegroundColor Cyan
Write-Host "======================================"
Write-Host ""

Write-Host "[1/5] TypeScript validation..." -ForegroundColor Yellow

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {
    throw "TypeScript validation failed"
}


Write-Host ""
Write-Host "[2/5] Preparing founder aggregation structure..." -ForegroundColor Yellow


$FounderRoot =
"src/core/intelligence/founder"

$TestRoot =
"src/core/intelligence/founder/__tests__"


if (!(Test-Path $FounderRoot)) {

    New-Item `
        -ItemType Directory `
        -Path $FounderRoot `
        | Out-Null

}


if (!(Test-Path $TestRoot)) {

    New-Item `
        -ItemType Directory `
        -Path $TestRoot `
        | Out-Null

}


$Files = @(

"FounderIntelligenceReport.ts",

"FounderIntelligenceAggregator.ts",

"__tests__/FounderIntelligenceAggregator.test.ts"

)


foreach ($file in $Files) {

    $target =
    Join-Path $FounderRoot $file


    if (!(Test-Path $target)) {

        New-Item `
            -ItemType File `
            -Path $target `
            | Out-Null


        Write-Host "Created $target"

    }

}



Write-Host ""
Write-Host "[3/5] Aggregation intelligence tests..." -ForegroundColor Yellow


npx vitest run `
src/core/intelligence/founder/__tests__/FounderIntelligenceAggregator.test.ts


if ($LASTEXITCODE -ne 0) {

    throw "MCK-EYE-INTELLIGENCE-003.3 tests failed"

}



Write-Host ""
Write-Host "[4/5] Generating intelligence evidence..." -ForegroundColor Yellow


$EvidencePath =
"tools/dev/mck-eye-intelligence-003-3-evidence.json"


if (!(Test-Path $EvidencePath)) {


@"
{
    "milestone":
        "MCK-EYE-INTELLIGENCE-003.3",

    "name":
        "Founder Intelligence Aggregation Engine",

    "status":
        "FOUNDATION",

    "signals":
        [
            "dependency",
            "impact",
            "migration",
            "governance"
        ]
}
"@ | Out-File `
$EvidencePath `
-Encoding utf8


Write-Host "Created $EvidencePath"

}



Write-Host ""
Write-Host "[5/5] COMPLETE" -ForegroundColor Green

Write-Host ""
Write-Host "======================================"
Write-Host "MCK-EYE-INTELLIGENCE-003.3"
Write-Host "FOUNDER INTELLIGENCE AGGREGATION ENGINE COMPLETE"
Write-Host "======================================"