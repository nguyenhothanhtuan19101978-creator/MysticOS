$TechnicalMapPatternCache = @{}

function Get-TechnicalMapSourceMatches {
    param(
        [string]$RepoRoot,
        [string]$Pattern
    )

    if (
        $TechnicalMapPatternCache.ContainsKey($Pattern)
    ) {
        return @(
            $TechnicalMapPatternCache[$Pattern]
        )
    }

    $Matches = @(
    git grep `
        -l `
        -F `
        -- `
        $Pattern `
        -- `
        src 2>$null |
        ForEach-Object {
            ($_ -replace "\\", "/").Trim()
        }
    )

    $TechnicalMapPatternCache[$Pattern] = @(
        $Matches
    )

    return @($Matches)
}

function Get-TechnicalMapCombinedMatches {
    param(
        [string]$RepoRoot,
        [string[]]$Patterns
    )

    $Matches = @()

    foreach ($Pattern in $Patterns) {
        $Matches += Get-TechnicalMapSourceMatches `
            -RepoRoot $RepoRoot `
            -Pattern $Pattern
    }

    return @(
        $Matches |
        Sort-Object -Unique
    )
}

function Get-TechnicalMapBoundaryEvidence {
    param(
        [string]$RepoRoot,
        [string]$Name,
        [string[]]$Patterns,
        [string[]]$ExpectedPaths,
        [bool]$VerifiedByBaseline = $false,
        [string]$VerificationState
    )

    $MatchedFiles = @(
        Get-TechnicalMapCombinedMatches `
            -RepoRoot $RepoRoot `
            -Patterns $Patterns
    )

    if ($MatchedFiles.Count -eq 0) {
        return [ordered]@{
            State = "UNKNOWN"
            Evidence = @()
        }
    }

    $ExpectedMatches = @()

    foreach ($File in $MatchedFiles) {

        foreach ($ExpectedPath in $ExpectedPaths) {

            $NormalizedExpected = (
                $ExpectedPath -replace "\\", "/"
            )

            if (
                $File.StartsWith(
                    $NormalizedExpected,
                    [System.StringComparison]::OrdinalIgnoreCase
                )
            ) {
                $ExpectedMatches += $File
                break
            }
        }
    }

    $ExpectedMatches = @(
        $ExpectedMatches |
        Sort-Object -Unique
    )

    if (
        $VerifiedByBaseline -and
        $VerificationState -in @(
            "CURRENT",
            "CURRENT_CODE_BASELINE"
        )
    ) {
        return [ordered]@{
            State = "VERIFIED"
            Evidence = $ExpectedMatches
        }
    }

    if (
        $ExpectedMatches.Count -gt 0
    ) {
        return [ordered]@{
            State = "TRACEABLE"
            Evidence = $ExpectedMatches
        }
    }

    if (
        $MatchedFiles.Count -gt 1
    ) {
        return [ordered]@{
            State = "TRACEABLE"
            Evidence = $MatchedFiles
        }
    }

    return [ordered]@{
        State = "FOUND"
        Evidence = $MatchedFiles
    }
}

function Get-TechnicalMapArchitectureState {
    param(
        [string]$RepoRoot,
        [hashtable]$Verification
    )

    $Contract = Get-TechnicalMapBoundaryEvidence `
        -RepoRoot $RepoRoot `
        -Name "Council Daily Work Contract" `
        -Patterns @(
            "CouncilDailyWorkContract"
        ) `
        -ExpectedPaths @(
            "src/core/bicanh/consultation/daily/"
        ) `
        -VerifiedByBaseline $true `
        -VerificationState $Verification.State

    $Invocation = Get-TechnicalMapBoundaryEvidence `
        -RepoRoot $RepoRoot `
        -Name "Council Daily Work Invocation" `
        -Patterns @(
            "CouncilDailyWorkInvocation"
        ) `
        -ExpectedPaths @(
            "src/core/bicanh/consultation/daily/"
        ) `
        -VerifiedByBaseline $true `
        -VerificationState $Verification.State

    $Checkpoint = Get-TechnicalMapBoundaryEvidence `
        -RepoRoot $RepoRoot `
        -Name "Checkpoint" `
        -Patterns @(
            "checkpoint:",
            "context.checkpoint"
        ) `
        -ExpectedPaths @(
            "src/core/bicanh/consultation/daily/"
        ) `
        -VerifiedByBaseline $false `
        -VerificationState $Verification.State

    # Persistence is deliberately strict.
    # Generic "checkpoint" matches are NOT persistence evidence.
    $Persistence = Get-TechnicalMapBoundaryEvidence `
        -RepoRoot $RepoRoot `
        -Name "Persistence" `
        -Patterns @(
            "CouncilDailyWorkPersistence",
            "CouncilDailyWorkCheckpointStore",
            "CouncilDailyWorkCheckpointRepository",
            "DailyWorkPersistence"
        ) `
        -ExpectedPaths @(
            "src/core/bicanh/consultation/daily/",
            "src/core/council/"
        ) `
        -VerifiedByBaseline $false `
        -VerificationState $Verification.State

    $Interpretation = Get-TechnicalMapBoundaryEvidence `
        -RepoRoot $RepoRoot `
        -Name "Interpretation" `
        -Patterns @(
            "CouncilDailyWorkInterpretation",
            "CouncilDailyWorkInterpretationContract"
        ) `
        -ExpectedPaths @(
            "src/core/bicanh/consultation/daily/"
        ) `
        -VerifiedByBaseline $false `
        -VerificationState $Verification.State

    $WorkIntent = Get-TechnicalMapBoundaryEvidence `
        -RepoRoot $RepoRoot `
        -Name "Next Work Intent" `
        -Patterns @(
            "CouncilWorkIntentSource",
            "CouncilWorkIntentQueue",
            "CouncilWorkIntentToRequest"
        ) `
        -ExpectedPaths @(
            "src/core/council/work/"
        ) `
        -VerifiedByBaseline $false `
        -VerificationState $Verification.State

    $Activation = Get-TechnicalMapBoundaryEvidence `
        -RepoRoot $RepoRoot `
        -Name "Autonomous Activation" `
        -Patterns @(
            "CouncilAutonomousActivation"
        ) `
        -ExpectedPaths @(
            "src/core/council/work/"
        ) `
        -VerifiedByBaseline $false `
        -VerificationState $Verification.State

    $RealityEvidence = Get-TechnicalMapBoundaryEvidence `
        -RepoRoot $RepoRoot `
        -Name "Reality / Evidence" `
        -Patterns @(
            "RealityInspectionReport",
            "EvidenceDecisionContext"
        ) `
        -ExpectedPaths @(
            "src/core/bicanh/"
        ) `
        -VerifiedByBaseline $false `
        -VerificationState $Verification.State

    $States = @(
        $Contract.State
        $Invocation.State
        $Checkpoint.State
        $Persistence.State
        $Interpretation.State
        $WorkIntent.State
        $Activation.State
    )

    $Unknown = @(
        $States |
        Where-Object {
            $_ -eq "UNKNOWN"
        }
    )

    $Found = @(
        $States |
        Where-Object {
            $_ -eq "FOUND"
        }
    )

    $Traceable = @(
        $States |
        Where-Object {
            $_ -eq "TRACEABLE"
        }
    )

    $ArchitectureState = if (
        $Unknown.Count -eq 0 -and
        $Found.Count -eq 0 -and
        $Traceable.Count -eq 0
    ) {
        "VERIFIED"
    }
    elseif (
        $Unknown.Count -eq 0 -and
        $Found.Count -eq 0
    ) {
        "TRACEABLE"
    }
    elseif (
        $Unknown.Count -le 2
    ) {
        "PARTIAL"
    }
    else {
        "INCOMPLETE"
    }

    return [ordered]@{
        Contract = $Contract
        Invocation = $Invocation
        Checkpoint = $Checkpoint
        Persistence = $Persistence
        Interpretation = $Interpretation
        WorkIntent = $WorkIntent
        Activation = $Activation
        RealityEvidence = $RealityEvidence

        UnknownCount = $Unknown.Count
        FoundCount = $Found.Count
        TraceableCount = $Traceable.Count

        State = $ArchitectureState
    }
}