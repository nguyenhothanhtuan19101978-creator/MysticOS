
function Get-TechnicalMapWorstState {
    param(
        [string[]]$States
    )

    $Rank = @{
        "VERIFIED"  = 4
        "TRACEABLE" = 3
        "FOUND"     = 2
        "UNKNOWN"   = 1
    }

    $SelectedState = "UNKNOWN"
    $SelectedRank = 99

    foreach ($State in $States) {
        if (
            $Rank.ContainsKey($State) -and
            $Rank[$State] -lt $SelectedRank
        ) {
            $SelectedState = $State
            $SelectedRank = $Rank[$State]
        }
    }

    return $SelectedState
}

function Resolve-TechnicalMapIntentBoundaryState {
    param(
        [string]$Boundary,
        [hashtable]$Architecture
    )

    $Normalized = $Boundary.ToUpperInvariant()

    if (
        $Normalized -match "CHECKPOINT" -and
        $Normalized -match "PERSISTENCE"
    ) {
        return Get-TechnicalMapWorstState @(
            $Architecture.Checkpoint.State
            $Architecture.Persistence.State
        )
    }

    if ($Normalized -match "CHECKPOINT") {
        return $Architecture.Checkpoint.State
    }

    if ($Normalized -match "PERSISTENCE") {
        return $Architecture.Persistence.State
    }

    if ($Normalized -match "INTERPRETATION") {
        return $Architecture.Interpretation.State
    }

    if ($Normalized -match "NEXT\s+WORK\s+INTENT") {
        return $Architecture.WorkIntent.State
    }

    if ($Normalized -match "ACTIVATION") {
        return $Architecture.Activation.State
    }

    if (
        $Normalized -match "REALITY" -or
        $Normalized -match "EVIDENCE"
    ) {
        return $Architecture.RealityEvidence.State
    }

    return "UNKNOWN"
}

function Get-TechnicalMapIntelligence {
    param(
        [hashtable]$Repository,
        [hashtable]$Verification,
        [hashtable]$Intent,
        [hashtable]$Architecture
    )

    $IntentAnalysis = @()

    foreach ($Boundary in $Intent.RequiredBoundaries) {
        $SystemState = Resolve-TechnicalMapIntentBoundaryState `
            -Boundary $Boundary `
            -Architecture $Architecture

        if ($SystemState -eq "VERIFIED") {
            $Coverage = "COVERED"
        }
        elseif (
            $SystemState -eq "TRACEABLE" -or
            $SystemState -eq "FOUND"
        ) {
            $Coverage = "REVIEW_REQUIRED"
        }
        else {
            $Coverage = "GAP"
        }

        $IntentAnalysis += [PSCustomObject]@{
            IntentBoundary = $Boundary
            SystemState    = $SystemState
            Coverage       = $Coverage
        }
    }

    $IntentGaps = @(
        $IntentAnalysis |
            Where-Object {
                $_.Coverage -eq "GAP"
            }
    )

    $IntentReview = @(
        $IntentAnalysis |
            Where-Object {
                $_.Coverage -eq "REVIEW_REQUIRED"
            }
    )

    # --------------------------------------------------------
    # INTENT COVERAGE
    # DEFINED is distinct from ACTIVE.
    # --------------------------------------------------------

    if ($Intent.State -eq "NOT_DEFINED") {
        $IntentCoverage = "NOT_DEFINED"
    }
    elseif ($Intent.State -eq "DRAFT") {
        $IntentCoverage = "DRAFT"
    }
    elseif ($Intent.RequiredBoundaries.Count -eq 0) {
        $IntentCoverage = "NO_BOUNDARIES_DECLARED"
    }
    elseif ($IntentGaps.Count -gt 0) {
        $IntentCoverage = "GAP_DETECTED"
    }
    elseif ($IntentReview.Count -gt 0) {
        $IntentCoverage = "REVIEW_REQUIRED"
    }
    else {
        $IntentCoverage = "COVERED"
    }

    # --------------------------------------------------------
    # INTENT GAP
    # --------------------------------------------------------

    if ($Intent.State -eq "NOT_DEFINED") {
        $IntentGap = (
            "Founder Intent source exists, but no active Intent statement is defined."
        )
    }
    elseif ($Intent.State -eq "DRAFT") {
        $IntentGap = (
            "Founder Intent is drafted but not yet active."
        )
    }
    elseif ($Intent.RequiredBoundaries.Count -eq 0) {
        if ($Intent.State -eq "DEFINED") {
            $IntentGap = (
                "Defined Founder Intent has no explicit Required Boundaries."
            )
        }
        else {
            $IntentGap = (
                "Active Intent has no explicit Required Boundaries."
            )
        }
    }
    elseif ($IntentGaps.Count -gt 0) {
        $IntentGap = (
            $IntentGaps |
                ForEach-Object {
                    "{0} -> {1}" -f `
                        $_.IntentBoundary, `
                        $_.SystemState
                }
        ) -join "; "
    }
    elseif ($IntentReview.Count -gt 0) {
        $IntentGap = (
            $IntentReview |
                ForEach-Object {
                    "{0} -> {1}" -f `
                        $_.IntentBoundary, `
                        $_.SystemState
                }
        ) -join "; "
    }
    else {
        $IntentGap = "No structural Intent -> System gap detected."
    }

    # --------------------------------------------------------
    # MAP INTELLIGENCE STATE
    # --------------------------------------------------------

    switch ($Architecture.State) {
        "VERIFIED" {
            $MapIntelligenceState = "VERIFIED"
        }

        "TRACEABLE" {
            $MapIntelligenceState = "TRACEABLE_REVIEW_REQUIRED"
        }

        "PARTIAL" {
            $MapIntelligenceState = "PARTIAL_INVESTIGATION_REQUIRED"
        }

        default {
            $MapIntelligenceState = "DISCOVERY_REQUIRED"
        }
    }

    # --------------------------------------------------------
    # NEXT ACTION
    # Preserve Founder authority over Intent activation.
    # --------------------------------------------------------

    if ($Intent.State -eq "NOT_DEFINED") {
        $NextAction = (
            "Define Founder Intent statement before encoding new A.2 assumptions"
        )
    }
    elseif ($Intent.State -eq "DRAFT") {
        $NextAction = (
            "Review and activate Founder Intent before encoding new A.2 assumptions"
        )
    }
    elseif ($Intent.RequiredBoundaries.Count -eq 0) {
        if ($Intent.State -eq "DEFINED") {
            $NextAction = (
                "Founder review: declare Required Boundaries for DEFINED Intent; activation remains a Founder decision"
            )
        }
        else {
            $NextAction = (
                "Declare Required Boundaries for the active Founder Intent"
            )
        }
    }
    elseif ($IntentGaps.Count -gt 0) {
        $FirstGap = $IntentGaps | Select-Object -First 1

        $NextAction = (
            "Inspect Intent boundary: $($FirstGap.IntentBoundary)"
        )
    }
    elseif ($IntentReview.Count -gt 0) {
        $FirstReview = $IntentReview | Select-Object -First 1

        $NextAction = (
            "Verify Intent boundary: $($FirstReview.IntentBoundary)"
        )
    }
    elseif ($Architecture.Persistence.State -eq "UNKNOWN") {
        $NextAction = (
            "Inspect durable Daily Work persistence boundary"
        )
    }
    elseif ($Architecture.Checkpoint.State -eq "UNKNOWN") {
        $NextAction = (
            "Trace Daily Work checkpoint boundary"
        )
    }
    elseif ($Architecture.Interpretation.State -eq "UNKNOWN") {
        $NextAction = (
            "Trace Daily Work interpretation boundary"
        )
    }
    elseif ($Architecture.WorkIntent.State -eq "UNKNOWN") {
        $NextAction = (
            "Trace Next Work Intent boundary"
        )
    }
    elseif ($Architecture.Activation.State -eq "UNKNOWN") {
        $NextAction = (
            "Trace Autonomous Activation boundary"
        )
    }
    else {
        $NextAction = (
            "Define smallest A.2 implementation boundary"
        )
    }

    return [ordered]@{
        ArchitectureState    = $Architecture.State
        MapIntelligenceState = $MapIntelligenceState

        IntentCoverageState  = $IntentCoverage
        IntentAnalysis       = @($IntentAnalysis)
        IntentGaps           = @($IntentGaps)
        IntentReview         = @($IntentReview)

        IntentGap            = $IntentGap
        NextAction           = $NextAction
    }
}