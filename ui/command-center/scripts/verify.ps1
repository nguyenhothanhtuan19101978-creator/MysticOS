$ErrorActionPreference = "Stop"
Set-Location (Split-Path -Parent $PSScriptRoot)

function Invoke-Check {
    param(
        [string]$Name,
        [scriptblock]$Command
    )

    Write-Host ""
    Write-Host "=== $Name ===" -ForegroundColor Cyan
    & $Command

    if ($LASTEXITCODE -ne 0) {
        Write-Host "FAILED: $Name (exit code $LASTEXITCODE)" -ForegroundColor Red
        exit $LASTEXITCODE
    }
}

Invoke-Check "Git whitespace check" { git diff --check }
Invoke-Check "Prettier changed-file check" { npm run format:check }
Invoke-Check "TypeScript and production build" { & .\node_modules\.bin\tsc.cmd -b; if ($LASTEXITCODE -eq 0) { & .\node_modules\.bin\vite.cmd build } }
Invoke-Check "Vitest test suite" { & .\node_modules\.bin\vitest.cmd run }

Write-Host ""
Write-Host "=== Final Git status ===" -ForegroundColor Cyan
git status --short

if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}

Write-Host ""
Write-Host "VERIFICATION PASSED" -ForegroundColor Green

