param(
    [string]$MapPath = "docs/architecture/TECHNICAL-MAP.md"
)

$ErrorActionPreference = "Stop"

$Engine = Join-Path `
    $PSScriptRoot `
    "technical-map/update.ps1"

if (-not (Test-Path $Engine)) {
    throw "Technical Map engine not found: $Engine"
}

& $Engine -MapPath $MapPath
exit $LASTEXITCODE