<#
MCK-EYE-INTELLIGENCE-002.2
JSX Semantic Relationship Intelligence
#>

$ErrorActionPreference = "Stop"

$Root =
    Resolve-Path "."

$Evidence =
    Join-Path `
        $Root `
        "tools/dev/evidence/MCK-EYE-INTELLIGENCE-002.2"

New-Item `
    -ItemType Directory `
    -Force `
    -Path $Evidence |
    Out-Null

$requiredFiles = @(
    "src/core/intelligence/code-vision/JSXSemanticRelationship.ts",
    "src/core/intelligence/code-vision/JSXSemanticRelationshipAnalyzer.ts",
    "src/core/intelligence/code-vision/JSXSemanticRelationshipContext.ts",
    "src/core/intelligence/code-vision/__tests__/JSXSemanticRelationshipAnalyzer.test.ts"
)

$missing = @(
    $requiredFiles |
        Where-Object {
            -not (Test-Path $_)
        }
)

if ($missing.Count -gt 0) {
    throw (
        "Missing required MCK-EYE-INTELLIGENCE-002.2 files: " +
        ($missing -join ", ")
    )
}

Write-Host ""
Write-Host "======================================" -ForegroundColor Cyan
Write-Host " MCK-EYE-INTELLIGENCE-002.2" -ForegroundColor Cyan
Write-Host " JSX SEMANTIC RELATIONSHIP INTELLIGENCE" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[1/3] TypeScript validation..." -ForegroundColor Yellow
npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {
    throw "TypeScript validation failed."
}

Write-Host "[2/3] Relationship tests..." -ForegroundColor Yellow
npx vitest run `
    "src/core/intelligence/code-vision/__tests__/JSXSemanticRelationshipAnalyzer.test.ts"

if ($LASTEXITCODE -ne 0) {
    throw "MCK-EYE-INTELLIGENCE-002.2 tests failed."
}

$report = @{
    milestone = "MCK-EYE-INTELLIGENCE-002.2"
    capability = "JSX_SEMANTIC_RELATIONSHIP_INTELLIGENCE"

    status = "JSX_SEMANTIC_RELATIONSHIP_READY"

    health = "GREEN"

    foundation = "MCK-EYE-INTELLIGENCE-002.1"

    relationships = @(
        "PARENT_CHILD",
        "CONTAINS",
        "COMPONENT_USAGE",
        "PROP_BINDING",
        "EXPRESSION_BINDING",
        "RENDERS"
    )

    analyzers = @(
        "Parent-Child Relationship Analysis",
        "Containment Analysis",
        "Component Usage Analysis",
        "Prop Binding Analysis",
        "Expression Binding Analysis",
        "Render Relationship Analysis",
        "Semantic Relationship Validation",
        "Immutable Boundary Validation"
    )
}

$output =
    Join-Path `
        $Evidence `
        "jsx-semantic-relationship.json"

$report |
    ConvertTo-Json -Depth 10 |
    Out-File `
        -FilePath $output `
        -Encoding utf8

Write-Host ""
Write-Host "======================================" -ForegroundColor Green
Write-Host " MCK-EYE-INTELLIGENCE-002.2" -ForegroundColor Green
Write-Host " JSX SEMANTIC RELATIONSHIP COMPLETE" -ForegroundColor Green
Write-Host " Health: GREEN" -ForegroundColor Green
Write-Host "======================================" -ForegroundColor Green
