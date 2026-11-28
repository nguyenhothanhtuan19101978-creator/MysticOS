[CmdletBinding()]
param(
    [switch]$Fetch
)

$ErrorActionPreference = 'Stop'

# Ensure native Git output is decoded correctly on Windows PowerShell.
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[Console]::OutputEncoding = $utf8NoBom
$OutputEncoding = $utf8NoBom

$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path

function Invoke-GitRead {
    param(
        [Parameter(Mandatory = $true)]
        [string[]]$GitArguments
    )

    $output = & git -C $projectRoot @GitArguments 2>&1
    $exitCode = $LASTEXITCODE
    if ($exitCode -ne 0) {
        throw "git $($GitArguments -join ' ') failed with exit code $exitCode.$([Environment]::NewLine)$($output -join [Environment]::NewLine)"
    }
    return ($output -join [Environment]::NewLine)
}

$repoRootText = Invoke-GitRead -GitArguments @('rev-parse', '--show-toplevel')
$repoRoot = ($repoRootText -split '\r?\n')[0].Trim()
if (-not (Test-Path -LiteralPath $repoRoot -PathType Container)) {
    throw "Git reported a repository root that does not exist: $repoRoot"
}

$documents = @(
    @{ Label = 'CONTINUITY HANDOFF'; Path = Join-Path $projectRoot 'docs/continuity/MYSTICOS_HANDOFF.md' },
    @{ Label = 'DEVELOPMENT PROTOCOL'; Path = Join-Path $projectRoot 'docs/MYSTICOS_DEVELOPMENT_PROTOCOL.md' },
    @{ Label = 'ARCHITECTURE INDEX'; Path = Join-Path $projectRoot 'docs/architecture/MYSTICOS_ARCHITECTURE_INDEX.md' },
    @{ Label = 'REALITY EVIDENCE CONTRACT'; Path = Join-Path $projectRoot 'docs/architecture/REALITY_EVIDENCE_CONTRACT.md' }
)

Write-Output '=== MYSTICOS CONTINUITY BOOTSTRAP ==='
Write-Output "Project root: $projectRoot"
Write-Output "Git repository root: $repoRoot"
if ($Fetch) {
    Write-Output 'Mode: read-only inspection plus explicit fetch'
    Write-Output ([Environment]::NewLine + '=== FETCH ORIGIN ===')
    Write-Output (Invoke-GitRead -GitArguments @('fetch', 'origin'))
} else {
    Write-Output 'Mode: read-only inspection; no network fetch'
}

Write-Output ([Environment]::NewLine + '=== CURRENT GIT STATE ===')
Write-Output (Invoke-GitRead -GitArguments @('status', '--short', '--branch'))
Write-Output ([Environment]::NewLine + '=== RECENT COMMITS ===')
Write-Output (Invoke-GitRead -GitArguments @('log', '-5', '--oneline', '--decorate'))
Write-Output ([Environment]::NewLine + '=== CONFIGURED REMOTES ===')
$remotes = Invoke-GitRead -GitArguments @('remote', '-v')
if ([string]::IsNullOrWhiteSpace($remotes)) {
    Write-Output '(No Git remotes configured.)'
} else {
    Write-Output $remotes
}

foreach ($document in $documents) {
    Write-Output ([Environment]::NewLine + "=== $($document.Label) ===")
    if (-not (Test-Path -LiteralPath $document.Path -PathType Leaf)) {
        Write-Warning "Canonical document is missing: $($document.Path)"
        continue
    }
    Get-Content -LiteralPath $document.Path -Raw
}

Write-Output ([Environment]::NewLine + '=== SAFETY ===')
Write-Output 'No files were changed. No files were staged or committed. No push was performed.'
Write-Output 'Review the handoff against the live Git state before resuming work.'
