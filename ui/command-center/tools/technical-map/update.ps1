param(
    [string]$MapPath = "docs/architecture/TECHNICAL-MAP.md"
)

$ErrorActionPreference = "Stop"

$ModuleRoot = if (
    -not [string]::IsNullOrWhiteSpace($PSScriptRoot)
) {
    $PSScriptRoot
}
else {
    Split-Path -Parent $MyInvocation.MyCommand.Path
}

if ([string]::IsNullOrWhiteSpace($ModuleRoot)) {
    throw "Unable to resolve Technical Map module root. Run the script from a file."
}

. (Join-Path $ModuleRoot "config.ps1")

$Config = Get-TechnicalMapConfig -MapPath $MapPath

Push-Location -LiteralPath $Config.RepoRoot

try {

    . (Join-Path $ModuleRoot "repository.ps1")
    . (Join-Path $ModuleRoot "verification.ps1")
    . (Join-Path $ModuleRoot "intent.ps1")
    . (Join-Path $ModuleRoot "architecture.ps1")
    . (Join-Path $ModuleRoot "intelligence.ps1")
    . (Join-Path $ModuleRoot "governance-boundaries.ps1")
    . (Join-Path $ModuleRoot "renderer.ps1")

    $Repository = Get-TechnicalMapRepositoryState `
        -RepoRoot $Config.RepoRoot

    $Verification = Get-TechnicalMapVerificationState `
        -RepoRoot $Config.RepoRoot `
        -Config $Config `
        -Repository $Repository

    $Intent = Get-TechnicalMapIntentState `
        -IntentPath $Config.FounderIntentPath

    $Architecture = Get-TechnicalMapArchitectureState `
        -RepoRoot $Config.RepoRoot `
        -Verification $Verification

    $GovernanceEvidence = Get-TechnicalMapGovernanceBoundaryEvidence -RepoRoot $Config.RepoRoot -CurrentCommit $Repository.FullHead -RegistryPath $Config.GovernanceEvidencePath -RequiredBoundaries $Intent.RequiredBoundaries
    $GovernanceCoverageState = Get-TechnicalMapGovernanceCoverageState -Evidence $GovernanceEvidence

    $Intelligence = Get-TechnicalMapIntelligence `
        -Repository $Repository `
        -Verification $Verification `
        -Intent $Intent `
        -Architecture $Architecture

    $State = [ordered]@{
        Config = $Config
        Repository = $Repository
        Verification = $Verification
        Intent = $Intent
        Architecture = $Architecture
        Intelligence = $Intelligence
        GovernanceEvidence = $GovernanceEvidence
        GovernanceCoverageState = $GovernanceCoverageState
    }

    Write-TechnicalMap `
        -State $State `
        -MapPath $Config.MapPath

    Write-Host ""
    Write-Host "============================================================"
    Write-Host "MysticOS Technical Map - MODULAR ENGINE"
    Write-Host "============================================================"
    Write-Host ("Branch       : {0}" -f $Repository.Branch)
    Write-Host ("HEAD         : {0}" -f $Repository.Head)
    Write-Host ("Repository   : {0}" -f $Repository.WorkingTreeState)
    Write-Host ("Founder      : {0}" -f $Intent.State)
    Write-Host ("Intent Gap   : {0}" -f $Intelligence.IntentCoverageState)
    Write-Host ("Governance   : {0}" -f $GovernanceCoverageState)
    Write-Host ("Verification : {0}" -f $Verification.State)
    Write-Host ("Architecture : {0}" -f $Architecture.State)
    Write-Host ("Intelligence : {0}" -f $Intelligence.MapIntelligenceState)
    Write-Host ("Next action  : {0}" -f $Intelligence.NextAction)
    Write-Host ("Regression   : {0}" -f $Verification.RegressionRequired)
    Write-Host "============================================================"

}
finally {
    Pop-Location
}