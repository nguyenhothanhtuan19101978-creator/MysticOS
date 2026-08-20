#requires -Version 5.1

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host " FAMILY-A-PASS5-A3.1 — TYPE IMPORT NORMALIZER" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan

$Root = (Get-Location).Path
$Src  = Join-Path $Root "src"

if (-not (Test-Path $Src)) {
    throw "src directory not found: $Src"
}

$BeforeLog = Join-Path $Root "family-a-pass5-a3-before-tsc.txt"
$AfterLog  = Join-Path $Root "family-a-pass5-a3-after-tsc.txt"
$AuditLog  = Join-Path $Root "family-a-pass5-a3-type-import-audit.txt"

# --------------------------------------------------
# 1. BASELINE
# --------------------------------------------------

Write-Host "[1/5] Running baseline TypeScript check..." -ForegroundColor Yellow

npx tsc --noEmit --pretty false 2>&1 |
    Tee-Object -FilePath $BeforeLog

$beforeExit = $LASTEXITCODE

Write-Host "Baseline TSC exit: $beforeExit" -ForegroundColor Yellow

# --------------------------------------------------
# 2. COLLECT TS1484
# --------------------------------------------------

Write-Host ""
Write-Host "[2/5] Collecting TS1484 diagnostics..." -ForegroundColor Yellow

$baselineLines = Get-Content -Path $BeforeLog

$ts1484ByFile = @{}

foreach ($line in $baselineLines) {

    if ($line -notmatch "TS1484") {
        continue
    }

    if ($line -match "^(.+?)\(\d+,\d+\): error TS1484: '([^']+)'") {

        $relativeFile = $matches[1]
        $symbol = $matches[2]

        $fullFile = Join-Path $Root $relativeFile

        if (-not $ts1484ByFile.ContainsKey($fullFile)) {
            $ts1484ByFile[$fullFile] = @()
        }

        $ts1484ByFile[$fullFile] += $symbol
    }
}

$totalSymbols = 0

foreach ($key in $ts1484ByFile.Keys) {
    $totalSymbols += $ts1484ByFile[$key].Count
}

Write-Host "TS1484 files   : $($ts1484ByFile.Keys.Count)" -ForegroundColor Gray
Write-Host "TS1484 symbols : $totalSymbols" -ForegroundColor Gray

# --------------------------------------------------
# 3. NORMALIZE ONLY SINGLE-PURPOSE TYPE IMPORTS
# --------------------------------------------------

Write-Host ""
Write-Host "[3/5] Normalizing safe type imports..." -ForegroundColor Yellow

$changedFiles = @()
$changedImports = 0

foreach ($filePath in $ts1484ByFile.Keys) {

    if (-not (Test-Path $filePath)) {
        Write-Host "SKIP missing: $filePath" -ForegroundColor DarkYellow
        continue
    }

    $symbols = $ts1484ByFile[$filePath]

    $original = [System.IO.File]::ReadAllText($filePath)

    if ([string]::IsNullOrWhiteSpace($original)) {
        continue
    }

    $lines = $original -split "`r?`n"
    $newLines = New-Object System.Collections.Generic.List[string]

    $fileChanged = $false

    foreach ($line in $lines) {

        $newLine = $line

        # ------------------------------------------
        # Simple form:
        #
        # import { Foo } from "./x";
        #
        # Only convert when ALL imported names are
        # confirmed by TS1484.
        # ------------------------------------------

        if ($line -match '^\s*import\s*\{([^}]*)\}\s*from\s*([`"''])([^`"'']+)\2\s*;?\s*$') {

            $body = $matches[1]
            $quote = $matches[2]
            $module = $matches[3]

            $items = @(
                $body -split ',' |
                ForEach-Object {
                    $_.Trim()
                } |
                Where-Object {
                    $_ -ne ""
                }
            )

            if ($items.Count -gt 0) {

                $allType = $true

                foreach ($item in $items) {

                    $candidate = $item

                    if ($candidate -match '^\s*type\s+(.+)$') {
                        continue
                    }

                    if ($candidate -match '^([A-Za-z_$][A-Za-z0-9_$]*)\s+as\s+([A-Za-z_$][A-Za-z0-9_$]*)$') {
                        $candidate = $matches[1]
                    }

                    if (-not ($symbols -contains $candidate)) {
                        $allType = $false
                        break
                    }
                }

                if ($allType) {

                    $indent = ""

                    if ($line -match '^(\s*)') {
                        $indent = $matches[1]
                    }

                    $newLine =
                        $indent +
                        "import type { " +
                        ($items -join ", ") +
                        " } from " +
                        $quote +
                        $module +
                        $quote +
                        ";"

                    if ($newLine -ne $line) {
                        $changedImports++
                        $fileChanged = $true
                    }
                }
            }
        }

        # ------------------------------------------
        # Already type import:
        #
        # import type { Foo } ...
        #
        # Leave untouched.
        # ------------------------------------------

        [void]$newLines.Add($newLine)
    }

    if ($fileChanged) {

        $updated = $newLines -join "`r`n"

        [System.IO.File]::WriteAllText(
            $filePath,
            $updated,
            (New-Object System.Text.UTF8Encoding($false))
        )

        $changedFiles += $filePath

        Write-Host (
            "FIXED: " + $filePath.Substring($Root.Length + 1)
        ) -ForegroundColor Green
    }
}

# --------------------------------------------------
# 4. AUDIT
# --------------------------------------------------

Write-Host ""
Write-Host "[4/5] Writing audit..." -ForegroundColor Yellow

$auditLines = @()

$auditLines += "=================================================="
$auditLines += "FAMILY-A-PASS5-A3.1 — TYPE IMPORT AUDIT"
$auditLines += "=================================================="
$auditLines += "Root: $Root"
$auditLines += ""
$auditLines += "TS1484 symbols detected : $totalSymbols"
$auditLines += "Imports normalized      : $changedImports"
$auditLines += "Files changed           : $($changedFiles.Count)"
$auditLines += ""

foreach ($file in $changedFiles) {
    $auditLines += (
        "CHANGED " + $file.Substring($Root.Length + 1)
    )
}

[System.IO.File]::WriteAllLines(
    $AuditLog,
    $auditLines,
    (New-Object System.Text.UTF8Encoding($false))
)

# --------------------------------------------------
# 5. VERIFY
# --------------------------------------------------

Write-Host ""
Write-Host "[5/5] Running post-normalizer TypeScript check..." -ForegroundColor Yellow

npx tsc --noEmit --pretty false 2>&1 |
    Tee-Object -FilePath $AfterLog

$afterExit = $LASTEXITCODE

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host " FAMILY-A-PASS5-A3.1 — RESULT" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Baseline exit : $beforeExit" -ForegroundColor Gray
Write-Host "After exit    : $afterExit" -ForegroundColor Gray
Write-Host "TS1484 input  : $totalSymbols" -ForegroundColor Gray
Write-Host "Imports fixed  : $changedImports" -ForegroundColor Gray
Write-Host "Files changed  : $($changedFiles.Count)" -ForegroundColor Gray
Write-Host ""
Write-Host "Before: $BeforeLog" -ForegroundColor Gray
Write-Host "After : $AfterLog" -ForegroundColor Gray
Write-Host "Audit : $AuditLog" -ForegroundColor Gray
Write-Host "==================================================" -ForegroundColor Cyan

exit $afterExit