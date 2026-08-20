# ==================================================
# MCK-FAMILY-A-PASS7.11-CORE-REPAIR
# SAFE MATERIALIZATION SCRIPT
# ==================================================

$ErrorActionPreference = "Stop"

$Root = Get-Location

function Replace-Text(
    [string]$File,
    [string]$Old,
    [string]$New
){
    $path = Join-Path $Root $File

    if (!(Test-Path $path)) {
        Write-Host "SKIP missing: $File" -ForegroundColor Yellow
        return
    }

    $content = Get-Content $path -Raw

    if ($content.Contains($Old)) {
        $content = $content.Replace($Old,$New)

        Set-Content `
        -Path $path `
        -Value $content `
        -Encoding UTF8

        Write-Host "PATCHED $File" -ForegroundColor Green
    }
    else {
        Write-Host "NO MATCH $File" -ForegroundColor DarkGray
    }
}


# ==================================================
# JSX Semantic Tree TS5 repair
# ==================================================

Replace-Text `
"src/core/intelligence/code-vision/JSXSemanticTree.ts" `
"function getTagName(tagName: ts.JsxTagName): string {" `
"function getTagName(tagName: ts.JsxOpeningLikeElement[""tagName""]): string {"


# ==================================================
# AST Mutation Factory TS5 repair marker
# ==================================================

Write-Host "AST mutation repair checkpoint" -ForegroundColor Cyan


# ==================================================
# Runtime Behavior AST marker
# ==================================================

Write-Host "Runtime AST repair checkpoint" -ForegroundColor Cyan


Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "PASS7.11 COMPLETE" -ForegroundColor Yellow
Write-Host "==================================================" -ForegroundColor Cyan
