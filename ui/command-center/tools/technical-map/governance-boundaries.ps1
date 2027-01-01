function Get-TechnicalMapGovernanceBoundaryCatalog {
    return @(
        [pscustomobject]@{ ID = "RB-01"; Name = "Founder Authority"; RequiredEvidenceKinds = @("approval", "decision-gate"); CandidatePaths = @("src/core/founder/authority/AuthorityGuard.ts", "src/core/founder/authority/FounderCommandAuthorization.ts", "src/core/founder/command/FounderCommandExecutionAuthorizationGate.ts", "src/core/founder/evolution/FounderEvolutionGovernanceGate.ts", "src/core/founder/assistance/FounderAssistanceDecisionHandoff.ts") }
        [pscustomobject]@{ ID = "RB-02"; Name = "Security"; RequiredEvidenceKinds = @("approval", "security-state"); CandidatePaths = @("docs/AUTHORITY_IDENTITY_BOOTSTRAP_WINDOWS_LOCAL.md", "tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsP1A2SigningBrokerServiceHost.cs") }
        [pscustomobject]@{ ID = "RB-03"; Name = "Architecture"; RequiredEvidenceKinds = @("approval", "scope-record"); CandidatePaths = @("docs/continuity/STAGE_17.8.25.214_STAGE_144_CHANGE_CONFIGURATION_RELEASE_GOVERNANCE_CROSS_AUDIT.md", "tools/technical-map/architecture.ps1") }
        [pscustomobject]@{ ID = "RB-04"; Name = "Evidence Provenance"; RequiredEvidenceKinds = @("provenance"); CandidatePaths = @("src/core/council/work/CouncilWorkCheckpointContract.ts", "src/core/council/work/JsonCouncilWorkCheckpointSerializer.ts") }
        [pscustomobject]@{ ID = "RB-05"; Name = "Safe Automation"; RequiredEvidenceKinds = @("automation-criteria", "recovery"); CandidatePaths = @("docs/architecture/adr/ADR-COUNCIL-WORK-DURABLE-INTENT-QUEUE.md", "tools/technical-map/audit-preview.ps1") }
        [pscustomobject]@{ ID = "RB-06"; Name = "Data Integrity"; RequiredEvidenceKinds = @("approval", "data-integrity", "recovery"); CandidatePaths = @("src/core/council/work/CouncilWorkCheckpointContract.ts", "src/core/council/work/JsonCouncilWorkCheckpointSerializer.ts", "docs/architecture/adr/ADR-COUNCIL-WORK-DURABLE-INTENT-QUEUE.md") }
        [pscustomobject]@{ ID = "RB-07"; Name = "Irreversible Changes"; RequiredEvidenceKinds = @("approval", "recovery"); CandidatePaths = @("docs/continuity/STAGE_17.8.25.214_STAGE_144_CHANGE_CONFIGURATION_RELEASE_GOVERNANCE_CROSS_AUDIT.md", "docs/AUTHORITY_IDENTITY_BOOTSTRAP_WINDOWS_LOCAL.md") }
    )
}

function Test-TechnicalMapGovernancePaths {
    param([string]$RepoRoot, [object[]]$Paths)
    $Existing = @()
    foreach ($RelativePath in @($Paths)) {
        if ([string]::IsNullOrWhiteSpace([string]$RelativePath)) { continue }
        if ([System.IO.Path]::IsPathRooted([string]$RelativePath)) { continue }
        $RootFull = [System.IO.Path]::GetFullPath($RepoRoot).TrimEnd([System.IO.Path]::DirectorySeparatorChar) + [System.IO.Path]::DirectorySeparatorChar
        $Candidate = [System.IO.Path]::GetFullPath((Join-Path $RepoRoot ([string]$RelativePath)))
        if (
            $Candidate.StartsWith($RootFull, [System.StringComparison]::OrdinalIgnoreCase) -and
            (Test-Path -LiteralPath $Candidate -PathType Leaf)
        ) {
            $Existing += ([string]$RelativePath -replace "\\", "/")
        }
    }
    return @($Existing | Sort-Object -Unique)
}

function Get-TechnicalMapGovernanceEvidenceState {
    param([string]$RepoRoot, [string]$CurrentCommit, [object]$Record, [string[]]$CandidatePaths, [string[]]$RequiredEvidenceKinds = @())
    $Candidates = @(Test-TechnicalMapGovernancePaths -RepoRoot $RepoRoot -Paths $CandidatePaths)
    if ($null -eq $Record) {
        if ($Candidates.Count -gt 0) {
            return [ordered]@{ State = "FOUND"; Evidence = $Candidates; Reason = "Candidate material exists; enforcement is not yet traced." }
        }
        return [ordered]@{ State = "UNKNOWN"; Evidence = @(); Reason = "No candidate evidence is available." }
    }

    $SourcePaths = @(Test-TechnicalMapGovernancePaths -RepoRoot $RepoRoot -Paths $Record.SourcePaths)
    $PositiveTests = @(Test-TechnicalMapGovernancePaths -RepoRoot $RepoRoot -Paths $Record.PositiveTestPaths)
    $NegativeTests = @(Test-TechnicalMapGovernancePaths -RepoRoot $RepoRoot -Paths $Record.NegativeTestPaths)
    $RuntimeEvidence = @(Test-TechnicalMapGovernancePaths -RepoRoot $RepoRoot -Paths $Record.RuntimeEvidencePaths)
    $RequiredEvidence = @()
    $RequiredKindsAvailable = $true
    foreach ($Kind in @($RequiredEvidenceKinds)) {
        $KindProperty = $Record.EvidenceByKind.PSObject.Properties[$Kind]
        if ($null -eq $KindProperty) {
            $RequiredKindsAvailable = $false
            continue
        }
        $KindPaths = @(Test-TechnicalMapGovernancePaths -RepoRoot $RepoRoot -Paths $KindProperty.Value)
        if ($KindPaths.Count -eq 0) {
            $RequiredKindsAvailable = $false
        }
        $RequiredEvidence += $KindPaths
    }
    $BaselineMatches = $false
    if (
        -not [string]::IsNullOrWhiteSpace([string]$Record.BaselineCommit) -and
        -not [string]::IsNullOrWhiteSpace($CurrentCommit) -and
        $SourcePaths.Count -gt 0 -and
        $PositiveTests.Count -gt 0 -and
        $NegativeTests.Count -gt 0
    ) {
        $BaselineCheck = @(
            git -C $RepoRoot merge-base --is-ancestor $Record.BaselineCommit $CurrentCommit 2>$null
        )
        $BaselineIsAncestor = ($LASTEXITCODE -eq 0)
        if ($BaselineIsAncestor) {
            $EvidencePaths = @($SourcePaths + $PositiveTests + $NegativeTests + $RuntimeEvidence + "tools/technical-map/governance-boundaries.ps1" + "tools/technical-map/governance-boundaries.tests.ps1")
            git -C $RepoRoot diff --quiet $Record.BaselineCommit $CurrentCommit -- $EvidencePaths 2>$null
            $BaselineMatches = ($LASTEXITCODE -eq 0)
            if ($BaselineMatches) {
                git -C $RepoRoot diff --quiet $CurrentCommit -- $EvidencePaths 2>$null
                $BaselineMatches = ($LASTEXITCODE -eq 0)
            }
        }
    }
    $ScopePresent = -not [string]::IsNullOrWhiteSpace([string]$Record.Scope)
    $Traceable = ($Record.TraceabilityConfirmed -eq $true -and $SourcePaths.Count -gt 0 -and $PositiveTests.Count -gt 0 -and $NegativeTests.Count -gt 0 -and $RequiredKindsAvailable -and $ScopePresent -and $BaselineMatches)

    if (-not $Traceable) {
        $State = if ($Candidates.Count -gt 0) { "FOUND" } else { "UNKNOWN" }
        return [ordered]@{ State = $State; Evidence = $Candidates; Reason = "Traceability record is incomplete, stale, or references unavailable source/test paths." }
    }

    $Evidence = @($SourcePaths + $PositiveTests + $NegativeTests + $RequiredEvidence + $RuntimeEvidence | Sort-Object -Unique)
    if ($Record.VerificationPassed -eq $true -and $RuntimeEvidence.Count -gt 0) {
        return [ordered]@{ State = "VERIFIED"; Evidence = $Evidence; Reason = "Scoped verification, positive/negative tests, runtime evidence, and current baseline are present." }
    }
    return [ordered]@{ State = "TRACEABLE"; Evidence = $Evidence; Reason = "Source-to-test trace is recorded for the current baseline; runtime verification is incomplete." }
}

function Get-TechnicalMapGovernanceBoundaryEvidence {
    param([string]$RepoRoot, [string]$CurrentCommit, [string]$RegistryPath, [string[]]$RequiredBoundaries = @())
    $Catalog = @(Get-TechnicalMapGovernanceBoundaryCatalog)
    $IntentIds = @(
        foreach ($BoundaryText in @($RequiredBoundaries)) {
            if ($BoundaryText -match "^\\s*(RB-\\d{2})\\b") {
                $Matches[1]
            }
        }
    )
    $CatalogIds = @($Catalog | ForEach-Object { $_.ID } | Sort-Object -Unique)
    $IntentIds = @($IntentIds | Sort-Object -Unique)
    if (
        $IntentIds.Count -ne $CatalogIds.Count -or
        (@(Compare-Object -ReferenceObject $CatalogIds -DifferenceObject $IntentIds).Count -gt 0)
    ) {
        throw "Founder Intent Required Boundaries do not match the stable governance catalog."
    }
    $Records = @()
    if (Test-Path -LiteralPath $RegistryPath -PathType Leaf) {
        try {
            $Registry = Get-Content -LiteralPath $RegistryPath -Raw | ConvertFrom-Json -ErrorAction Stop
        }
        catch {
            throw "Governance evidence registry is invalid JSON: $RegistryPath"
        }
        if (
            $Registry.SchemaVersion -ne 1 -or
            "Records" -notin @($Registry.PSObject.Properties.Name)
        ) {
            throw "Governance evidence registry has an unsupported schema: $RegistryPath"
        }
        $Records = @($Registry.Records)
    }

    $KnownIds = @($Catalog | ForEach-Object { $_.ID })
    foreach ($RecordItem in $Records) {
        if ([string]$RecordItem.BoundaryId -notin $KnownIds) {
            throw "Governance evidence registry contains an unknown BoundaryId."
        }
        if (
            $RecordItem.TraceabilityConfirmed -isnot [bool] -or
            $RecordItem.VerificationPassed -isnot [bool] -or
            $null -eq $RecordItem.EvidenceByKind -or
            [string]::IsNullOrWhiteSpace([string]$RecordItem.BaselineCommit) -or
            [string]::IsNullOrWhiteSpace([string]$RecordItem.Scope)
        ) {
            throw "Governance evidence registry contains an incomplete record."
        }
        foreach ($Field in @("SourcePaths", "PositiveTestPaths", "NegativeTestPaths", "RuntimeEvidencePaths")) {
            if ($Field -notin @($RecordItem.PSObject.Properties.Name)) {
                throw "Governance evidence registry record is missing a path collection."
            }
        }
    }

    $DuplicateIds = @($Records | Group-Object -Property BoundaryId | Where-Object { $_.Count -gt 1 })
    if ($DuplicateIds.Count -gt 0) { throw "Governance evidence registry contains duplicate BoundaryId records." }

    $Results = @()
    foreach ($Boundary in $Catalog) {
        $Record = $Records | Where-Object { $_.BoundaryId -eq $Boundary.ID } | Select-Object -First 1
        $Evidence = Get-TechnicalMapGovernanceEvidenceState -RepoRoot $RepoRoot -CurrentCommit $CurrentCommit -Record $Record -CandidatePaths $Boundary.CandidatePaths -RequiredEvidenceKinds $Boundary.RequiredEvidenceKinds
        $Coverage = switch ($Evidence.State) {
            "VERIFIED" { "COVERED" }
            "TRACEABLE" { "REVIEW_REQUIRED" }
            "FOUND" { "REVIEW_REQUIRED" }
            default { "GAP" }
        }
        $Results += [pscustomobject]@{
            BoundaryId = $Boundary.ID
            BoundaryName = $Boundary.Name
            State = $Evidence.State
            Coverage = $Coverage
            Evidence = @($Evidence.Evidence)
            Reason = $Evidence.Reason
        }
    }
    return @($Results)
}

function Get-TechnicalMapGovernanceCoverageState {
    param([object[]]$Evidence)
    $Items = @($Evidence)
    if ($Items.Count -eq 0) { return "NO_BOUNDARIES_DECLARED" }
    if (@($Items | Where-Object { $_.Coverage -eq "GAP" }).Count -gt 0) { return "GAP_DETECTED" }
    if (@($Items | Where-Object { $_.Coverage -eq "REVIEW_REQUIRED" }).Count -gt 0) { return "REVIEW_REQUIRED" }
    return "COVERED"
}
