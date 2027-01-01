function Get-TechnicalMapConfig {
    param(
        [string]$MapPath = "docs/architecture/TECHNICAL-MAP.md"
    )

    $RepoRoot = (
        Resolve-Path (
            Join-Path $PSScriptRoot "..\.."
        )
    ).Path

    if ([string]::IsNullOrWhiteSpace($RepoRoot)) {
        throw "Unable to resolve repository root."
    }

    if ([System.IO.Path]::IsPathRooted($MapPath)) {
        $ResolvedMapPath = $MapPath
    }
    else {
        $ResolvedMapPath = Join-Path $RepoRoot $MapPath
    }

    $FounderIntentPath = Join-Path `
        $RepoRoot `
        "docs/architecture/FOUNDER-INTENT.md"

    return [ordered]@{
        RepoRoot            = $RepoRoot
        MapPath             = $ResolvedMapPath
        FounderIntentPath   = $FounderIntentPath
        GovernanceEvidencePath = Join-Path $RepoRoot "docs/architecture/FOUNDER-INTENT-GOVERNANCE-EVIDENCE.json"

        VerifiedCommit      = "c33d2a62"
        VerifiedTestFiles   = "518 / 518 PASS"
        VerifiedTests       = "1221 / 1221 PASS"

        ActiveMilestone     = "A.2"
        ActiveMilestoneName = "Council Daily Work Continuity"
    }
}