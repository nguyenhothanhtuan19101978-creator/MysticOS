$ErrorActionPreference = "Stop"

$Root = Get-Location

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "MCK-EYE-RUNTIME-OBSERVATION-003" -ForegroundColor Cyan
Write-Host "Remove Runtime Behavior Matrix from Mystic Eyes"
Write-Host "Reserve intelligence layer for Mystic Brain"
Write-Host "==================================================" -ForegroundColor Cyan


$RuntimePath = Join-Path $Root "src/core/intelligence/eye/runtime"

$Archive = Join-Path $Root "family-a-archive/mck-eye-runtime-behavior-deferred"

New-Item -ItemType Directory -Force -Path $Archive | Out-Null


$Files = @(
    "RuntimeBehaviorAstExtractor.ts",
    "__tests__/RuntimeBehaviorAstExtractor.test.ts"
)


foreach ($File in $Files) {

    $Source = Join-Path $RuntimePath $File

    if (Test-Path $Source) {

        $Destination = Join-Path $Archive $File

        $DestinationDir = Split-Path $Destination

        New-Item -ItemType Directory -Force -Path $DestinationDir | Out-Null

        Move-Item `
            -Path $Source `
            -Destination $Destination `
            -Force

        Write-Host "Archived: $File" -ForegroundColor Yellow
    }
}


$Index = Join-Path $RuntimePath "index.ts"

if (Test-Path $Index) {

    $Content = Get-Content $Index -Raw

    $Content = $Content `
        -replace '(?ms)export\s*\{\s*RuntimeBehaviorAstExtractor.*?\}\s*from\s*".*RuntimeBehaviorAstExtractor";',''

    Set-Content `
        -Path $Index `
        -Value $Content `
        -Encoding UTF8

    Write-Host "RuntimeBehaviorAstExtractor export removed"
}


$Readme = Join-Path $Archive "README.md"

@"
# MCK-EYE-RUNTIME-BEHAVIOR-DEFERRED

Runtime Behavior Matrix removed from Mystic Eyes.

Reason:
- Runtime behavior intelligence belongs to Mystic Brain.
- Mystic Eyes responsibility is observation only.

Current ownership:

Mystic Eyes:
- Code Discovery
- AST Reading
- JSX Semantic Tree
- Architecture Awareness
- Runtime Observation Contract

Mystic Brain future:
- Runtime Behavior Matrix
- Pattern Learning
- Prediction
- Evolution Decision
- UI Intelligence

Status:
DEFERRED
"@ | Set-Content $Readme -Encoding UTF8


Write-Host ""
Write-Host "Validation..."
Write-Host ""


Write-Host ""
Write-Host "Checking RuntimeBehaviorMatrix..."

$MatrixResult = git grep "RuntimeBehaviorMatrix" src/core/intelligence/eye 2>$null

if ($LASTEXITCODE -eq 0) {
    Write-Host $MatrixResult -ForegroundColor Yellow
}
else {
    Write-Host "RuntimeBehaviorMatrix not found" -ForegroundColor Green
}


Write-Host ""
Write-Host "Checking RuntimeBehaviorAstExtractor..."

$ExtractorResult = git grep "RuntimeBehaviorAstExtractor" src/core/intelligence/eye 2>$null

if ($LASTEXITCODE -eq 0) {
    Write-Host $ExtractorResult -ForegroundColor Yellow
}
else {
    Write-Host "RuntimeBehaviorAstExtractor not found" -ForegroundColor Green
}


Write-Host ""
Write-Host "Running runtime tests..."

npx vitest run src/core/intelligence/eye/runtime


Write-Host ""
Write-Host "=================================================="
Write-Host "MCK-EYE-RUNTIME-OBSERVATION-003 COMPLETE"
Write-Host "Runtime Behavior Matrix moved to Mystic Brain future layer."
Write-Host "=================================================="