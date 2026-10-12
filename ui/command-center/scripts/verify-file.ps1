param(
    [Parameter(Mandatory = $true, Position = 0)]
    [string]$Path,

    [string]$TestPath,

    [string]$VitestConfig
)

$ErrorActionPreference = "Stop"

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path.TrimEnd('\')
Set-Location -LiteralPath $RepoRoot

function Resolve-RepoFile {
    param([string]$InputPath)

    $Resolved = Resolve-Path -LiteralPath $InputPath -ErrorAction Stop
    $FullPath = $Resolved.Path
    $Prefix = $RepoRoot.TrimEnd('\') + '\'

    if (-not $FullPath.StartsWith(
        $Prefix, [System.StringComparison]::OrdinalIgnoreCase
    )) {
        throw "File must be inside repository: $InputPath"
    }

    return [PSCustomObject]@{
        FullPath = $FullPath
        Relative = $FullPath.Substring($Prefix.Length).Replace('\', '/')
    }
}

try {
    $Source = Resolve-RepoFile $Path

    if (-not (Test-Path -LiteralPath $Source.FullPath -PathType Leaf)) {
        throw "Source path is not a file: $Path"
    }

    $Test = $null
    $IsTestFile = [System.IO.Path]::GetFileName($Source.FullPath) -match '\.(test|spec)\.(ts|tsx|js|jsx|mjs|cjs)$'

    if ($TestPath) {
        $Test = Resolve-RepoFile $TestPath
    }
    elseif ($IsTestFile) {
        $Test = $Source
    }
    else {
        $Directory = Split-Path -Parent $Source.FullPath
        $BaseName = [System.IO.Path]::GetFileNameWithoutExtension($Source.FullPath)
        $Candidates = @(
            "$BaseName.test.ts", "$BaseName.spec.ts",
            "$BaseName.test.tsx", "$BaseName.spec.tsx",
            "$BaseName.test.js", "$BaseName.spec.js",
            "$BaseName.test.jsx", "$BaseName.spec.jsx",
            "$BaseName.test.mjs", "$BaseName.spec.mjs",
            "$BaseName.test.cjs", "$BaseName.spec.cjs"
        )

        foreach ($Candidate in $Candidates) {
            $CandidatePath = Join-Path $Directory $Candidate
            if (Test-Path -LiteralPath $CandidatePath -PathType Leaf) {
                $Test = Resolve-RepoFile $CandidatePath
                break
            }
        }
    }

    if ($VitestConfig) {
        $Config = Resolve-RepoFile $VitestConfig
        if (-not (Test-Path -LiteralPath $Config.FullPath -PathType Leaf)) {
            throw "Vitest config not found: $VitestConfig"
        }
    }

    $LintTargets = @($Source.Relative)
    if ($Test -and $Test.Relative -ne $Source.Relative) {
        $LintTargets += $Test.Relative
    }

    Write-Host "`n=== Targeted ESLint ===" -ForegroundColor Cyan
    Write-Host "Source: $($Source.Relative)"
    if ($Test) {
        Write-Host "Test:   $($Test.Relative)"
    }

    $PreviousPreference = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
        & npm exec -- eslint @LintTargets 2>&1
        $LintExitCode = $LASTEXITCODE
    }
    finally {
        $ErrorActionPreference = $PreviousPreference
    }

    if ($LintExitCode -ne 0) {
        Write-Host "FAIL: ESLint exit code $LintExitCode" -ForegroundColor Red
        exit $LintExitCode
    }

    if (-not $Test) {
        Write-Host "FAIL: No matching sibling test found." -ForegroundColor Red
        Write-Host "Specify the test explicitly with -TestPath."
        exit 2
    }

    Write-Host "`n=== Targeted Vitest ===" -ForegroundColor Cyan

    $PreviousPreference = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
        if ($VitestConfig) {
            & npm exec -- vitest run --config $Config.Relative $Test.Relative 2>&1
        }
        else {
            & npm exec -- vitest run $Test.Relative 2>&1
        }

        $VitestExitCode = $LASTEXITCODE
    }
    finally {
        $ErrorActionPreference = $PreviousPreference
    }

    if ($VitestExitCode -ne 0) {
        Write-Host "FAIL: Vitest exit code $VitestExitCode" -ForegroundColor Red
        exit $VitestExitCode
    }

    Write-Host "`nTARGETED VERIFICATION PASSED" -ForegroundColor Green
    exit 0
}
catch {
    Write-Host "VERIFY-FILE ERROR: $($_.Exception.Message)" -ForegroundColor Red
    exit 2
}



