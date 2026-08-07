# ==========================================
# MCK HYGIENE v1.1
# Repository Artifact Governance
# ==========================================

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================="
Write-Host "MCK HYGIENE v1.1"
Write-Host "============================="
Write-Host ""

$Root = Get-Location

Write-Host "[SCAN] Repository"
Write-Host ""

# ==========================================
# Artifact Rules
# ==========================================

$ArtifactPatterns = @(
    "\.bak$",
    "\.backup$",
    "\.tmp$",
    "\.temp$",
    "\.swp$",
    "\.swo$"
)

$AllowedArchivePath = "docs\archive"

$DetectedArtifacts = @()

# ==========================================
# Scan Files
# ==========================================

$Files = Get-ChildItem `
    -Path $Root `
    -Recurse `
    -File `
    -Force

foreach ($File in $Files) {

    $RelativePath = $File.FullName.Replace(
        $Root.Path + "\",
        ""
    )

    # Ignore archive history
    if ($RelativePath.StartsWith($AllowedArchivePath)) {
        continue
    }

    foreach ($Pattern in $ArtifactPatterns) {

        if ($File.Name -match $Pattern) {

            $DetectedArtifacts += $File.FullName

            break
        }
    }
}


# ==========================================
# Result
# ==========================================

if ($DetectedArtifacts.Count -gt 0) {

    Write-Host "[WARNING] Artifact Detected"
    Write-Host ""

    foreach ($Artifact in $DetectedArtifacts) {
        Write-Host $Artifact
    }

    Write-Host ""
    Write-Host "[ERROR] Repository Hygiene Failed"

    exit 1

}


Write-Host "[PASS] No Unauthorized Artifacts"

Write-Host ""
Write-Host "[PASS] Archive Policy"

Write-Host ""
Write-Host "============================="
Write-Host "MCK HYGIENE COMPLETE"
Write-Host "============================="

exit 0