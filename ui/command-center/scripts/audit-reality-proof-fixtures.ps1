[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$sourceRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\src")).Path

$files = @(
    Get-ChildItem -LiteralPath $sourceRoot -Recurse -File |
        Where-Object { $_.Name -match '\.(test|spec)\.(ts|tsx)$' }
)

$pattern = [regex]::new(
    '(?is)\breasons\s*:\s*\[(?<body>[^\]]*)\]'
)

$results = @()

foreach ($file in $files) {
    $content = [System.IO.File]::ReadAllText($file.FullName)

    foreach ($match in $pattern.Matches($content)) {
        $reasonBody = $match.Groups["body"].Value

        if (
            $reasonBody -match 'TEST_REALITY_PROOF_VERIFIED' -and
            $reasonBody -notmatch 'REALITY_PROOF_ATTESTATION_SIGNATURE_VALID'
        ) {
            $line = 1 + [regex]::Matches(
                $content.Substring(0, $match.Index),
                "`n"
            ).Count

            $results += [PSCustomObject]@{
                File   = $file.FullName.Substring($sourceRoot.Length).TrimStart('\')
                Line   = $line
                Reasons = ($reasonBody -replace '\s+', ' ').Trim()
                Action = "REVIEW ONLY - do not auto-edit"
            }
        }
    }
}

Write-Host ""
Write-Host "=== REALITY PROOF FIXTURE AUDIT ===" -ForegroundColor Cyan
Write-Host "Test files scanned: $($files.Count)"

if ($results.Count -eq 0) {
    Write-Host "No candidate fixtures found." -ForegroundColor Green
}
else {
    $results |
        Sort-Object File, Line |
        Format-Table -Wrap -AutoSize

    Write-Host "Review candidates: $($results.Count)" -ForegroundColor Yellow
}

Write-Host "Report only. No source files were modified."