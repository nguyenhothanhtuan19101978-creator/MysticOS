function Add-TechnicalMapLine {
    param(
        [System.Collections.Generic.List[string]]$Lines,
        [string]$Value = ""
    )

    $Lines.Add($Value) | Out-Null
}

function Add-TechnicalMapLines {
    param(
        [System.Collections.Generic.List[string]]$Lines,
        [string[]]$Values
    )

    foreach ($Value in $Values) {
        $Lines.Add($Value) | Out-Null
    }
}

function Get-TechnicalMapCodeFence {
    return ([char]96).ToString() * 3
}

function Get-TechnicalMapInlineCode {
    param(
        [string]$Value
    )

    $Fence = [char]96
    return $Fence + $Value + $Fence
}

function Get-TechnicalMapDisplayValue {
    param(
        [string]$Value
    )

    if ([string]::IsNullOrWhiteSpace($Value)) {
        return "NOT_DEFINED"
    }

    return $Value
}

function Add-ArchitectureEvidenceSection {
    param(
        [System.Collections.Generic.List[string]]$Lines,
        [string]$Name,
        [hashtable]$Data
    )

    Add-TechnicalMapLine $Lines
    Add-TechnicalMapLine $Lines ("### {0}" -f $Name)

    if (
        $null -eq $Data.Evidence -or
        $Data.Evidence.Count -eq 0
    ) {
        Add-TechnicalMapLine $Lines "- Evidence: **NONE**"
        return
    }

    foreach ($EvidenceFile in $Data.Evidence) {
        $CodeFile = Get-TechnicalMapInlineCode $EvidenceFile
        Add-TechnicalMapLine $Lines ("- {0}" -f $CodeFile)
    }
}

function Write-TechnicalMap {
    param(
        [hashtable]$State,
        [string]$MapPath
    )

    $Lines = [System.Collections.Generic.List[string]]::new()

    # ========================================================
    # PATH / DISPLAY NORMALIZATION
    # ========================================================

    $RepoRoot = $State.Config.RepoRoot

    if ([string]::IsNullOrWhiteSpace($RepoRoot)) {
        $RepoRoot = ""
    }
    else {
        $RepoRoot = $RepoRoot -replace "[\\/]+$", ""
    }

    $IntentRelativePath = $State.Intent.Path

    if (
        -not [string]::IsNullOrWhiteSpace($RepoRoot) -and
        -not [string]::IsNullOrWhiteSpace($IntentRelativePath)
    ) {
        $NormalizedRepoRoot = $RepoRoot -replace "\\", "/"
        $NormalizedIntentPath = $IntentRelativePath -replace "\\", "/"

        if (
            $NormalizedIntentPath.StartsWith(
                $NormalizedRepoRoot + "/",
                [System.StringComparison]::OrdinalIgnoreCase
            )
        ) {
            $IntentRelativePath = $NormalizedIntentPath.Substring(
                $NormalizedRepoRoot.Length + 1
            )
        }
        elseif (
            $NormalizedIntentPath.Equals(
                $NormalizedRepoRoot,
                [System.StringComparison]::OrdinalIgnoreCase
            )
        ) {
            $IntentRelativePath = "."
        }
        else {
            $IntentRelativePath = $NormalizedIntentPath
        }
    }
    elseif (
        -not [string]::IsNullOrWhiteSpace($IntentRelativePath)
    ) {
        $IntentRelativePath = $IntentRelativePath -replace "\\", "/"
    }
    else {
        $IntentRelativePath = "docs/architecture/FOUNDER-INTENT.md"
    }

    $IntentPathDisplay = Get-TechnicalMapInlineCode `
        $IntentRelativePath

    # ========================================================
    # DISPLAY VALUES
    # ========================================================

    $IntentIdDisplay = Get-TechnicalMapDisplayValue `
        $State.Intent.ID

    $IntentPriorityDisplay = Get-TechnicalMapDisplayValue `
        $State.Intent.Priority

    $IntentStatementDisplay = Get-TechnicalMapDisplayValue `
        $State.Intent.Statement

    $IntentOutcomeDisplay = Get-TechnicalMapDisplayValue `
        $State.Intent.DesiredOutcome

    $Fence = Get-TechnicalMapCodeFence
    $FenceText = $Fence + "text"

    # ========================================================
    # HEADER / MACHINE STATE
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        "# MysticOS Technical Map v5.3"
        ""
        "> Intent-aware technical intelligence surface for the MysticOS build loop."
        ""
        "## MACHINE STATE"
        ""
        $FenceText
        "STATE: A.2_READY"
        "CHECKPOINT: A.1_CLOSED"
        ("FOUNDER_INTENT: {0}" -f $State.Intent.State)
        ("INTENT_COVERAGE: {0}" -f $State.Intelligence.IntentCoverageState)
        ("VERIFICATION: {0}" -f $State.Verification.State)
        ("ARCHITECTURE: {0}" -f $State.Architecture.State)
        ("INTELLIGENCE: {0}" -f $State.Intelligence.MapIntelligenceState)
        "BLOCKED: NONE_RECORDED"
        ("NEXT: {0}" -f $State.Intelligence.NextAction)
        ("REGRESSION_REQUIRED: {0}" -f $State.Verification.RegressionRequired)
        $Fence
    )

    # ========================================================
    # MAP INTELLIGENCE
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## MAP INTELLIGENCE"
        ""
        ("- Repository: **{0}**" -f $State.Repository.WorkingTreeState)
        ("- Verification: **{0}**" -f $State.Verification.State)
        ("- Verification scope: **{0}**" -f $State.Verification.Scope)
        ("- Founder Intent: **{0}**" -f $State.Intent.State)
        ("- Intent coverage: **{0}**" -f $State.Intelligence.IntentCoverageState)
        ("- Active milestone: **{0}**" -f $State.Config.ActiveMilestoneName)
        ("- Architecture state: **{0}**" -f $State.Architecture.State)
        ("- Intelligence state: **{0}**" -f $State.Intelligence.MapIntelligenceState)
        ("- Intent -> System gap: **{0}**" -f $State.Intelligence.IntentGap)
        ("- Next action: **{0}**" -f $State.Intelligence.NextAction)
        ("- Full regression required: **{0}**" -f $State.Verification.RegressionRequired)
    )
        # ========================================================
    # REGRESSION EVIDENCE
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## REGRESSION EVIDENCE"
        ""
    )

    if (
        $null -eq $State.Verification.PostVerificationCodeChangeEvidence -or
        $State.Verification.PostVerificationCodeChangeEvidence.Count -eq 0
    ) {
        Add-TechnicalMapLine $Lines "- Evidence: **NONE**"
    }
    else {
        Add-TechnicalMapLines $Lines @(
            "| Commit | Message | File | Classification |"
            "|---|---|---|---|"
        )

        foreach (
            $Evidence in
            $State.Verification.PostVerificationCodeChangeEvidence
        ) {
            $ShortCommit = Get-TechnicalMapInlineCode `
                $Evidence.ShortCommit

            $File = Get-TechnicalMapInlineCode `
                $Evidence.File

            $Line = "| {0} | {1} | {2} | **{3}** |" -f `
                $ShortCommit, `
                $Evidence.Message, `
                $File, `
                $Evidence.Classification

            Add-TechnicalMapLine $Lines $Line
        }
    }

        Add-TechnicalMapLine $Lines

    Add-TechnicalMapLine $Lines "### Architecture Impact"
    Add-TechnicalMapLine $Lines

    $ArchitectureImpactCount = 0
    $ArchitectureImpactSeen = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)

    foreach ($ArchitectureProperty in $State.Architecture.Keys) {

        $Boundary = $State.Architecture[$ArchitectureProperty]

       if (
    $null -eq $Boundary -or
    $Boundary -isnot [System.Collections.IDictionary]
) {
    continue
}

        if (
            $null -eq $Boundary.Evidence -or
            $Boundary.Evidence.Count -eq 0
        ) {
            continue
        }

        foreach (
            $RegressionEvidence in
            $State.Verification.PostVerificationCodeChangeEvidence
        ) {

            $NormalizedRegressionFile = (
                $RegressionEvidence.File -replace "\\", "/"
            )

           $ArchitectureMatch = $Boundary.Evidence |
    ForEach-Object {
        ($_ -replace "\\", "/").TrimStart("/")
    } |
    Where-Object {
        $NormalizedEvidenceFile = $_

        $NormalizedRegressionFile -eq $NormalizedEvidenceFile -or
        $NormalizedRegressionFile.EndsWith(
            "/" + $NormalizedEvidenceFile,
            [System.StringComparison]::OrdinalIgnoreCase
        )
    }

            if ($null -eq $ArchitectureMatch) {
                continue
            }

            $ImpactKey = "{0}|{1}" -f `
                $NormalizedRegressionFile.ToLowerInvariant(), `
                ([string]$ArchitectureProperty).ToLowerInvariant()

            if (-not $ArchitectureImpactSeen.Add($ImpactKey)) {
                continue
            }

            $ArchitectureImpactCount++

            $BoundaryName = Get-TechnicalMapInlineCode `
                $ArchitectureProperty

            $BoundaryState = Get-TechnicalMapInlineCode `
                $Boundary.State

            $ImpactFile = Get-TechnicalMapInlineCode `
                $NormalizedRegressionFile

            Add-TechnicalMapLine $Lines (
                "- {0} -> **{1}** -> {2}" -f `
                    $ImpactFile, `
                    $BoundaryName, `
                    $BoundaryState
            )
        }
    }

    if ($ArchitectureImpactCount -eq 0) {
        Add-TechnicalMapLine $Lines `
            "- Architecture impact: **NONE_TRACEABLE**"
    }

    Add-TechnicalMapLine $Lines

    Add-TechnicalMapLine $Lines `
        "> Regression evidence explains the verification decision; architecture impact is derived from existing boundary evidence."
    # ========================================================
    # FOUNDER INTENT
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## FOUNDER INTENT"
        ""
        ("- Source: {0}" -f $IntentPathDisplay)
        ("- ID: **{0}**" -f $IntentIdDisplay)
        ("- State: **{0}**" -f $State.Intent.State)
        ("- Priority: **{0}**" -f $IntentPriorityDisplay)
        "- Statement:"
        ""
        $IntentStatementDisplay
        ("- Desired Outcome: **{0}**" -f $IntentOutcomeDisplay)
        ""
        "> Founder Intent is human-owned. The Technical Map may analyze it, but must never autonomously modify it."
    )

    # ========================================================
    # INTENT ALIGNMENT
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## INTENT -> SYSTEM ALIGNMENT"
        ""
        ("- Required boundaries: **{0}**" -f $State.Intent.RequiredBoundaries.Count)
        ("- Gap boundaries: **{0}**" -f $State.Intelligence.IntentGaps.Count)
        ("- Review boundaries: **{0}**" -f $State.Intelligence.IntentReview.Count)
        ""
        "| Founder Intent Boundary | System State | Coverage |"
        "|---|---|---|"
    )

    if (
        $State.Intelligence.IntentAnalysis.Count -eq 0
    ) {
        Add-TechnicalMapLine `
            $Lines `
            "| - | - | NO_BOUNDARIES_DECLARED |"
    }
    else {
        foreach ($Row in $State.Intelligence.IntentAnalysis) {
            $Line = "| {0} | {1} | {2} |" -f `
                $Row.IntentBoundary, `
                $Row.SystemState, `
                $Row.Coverage

            Add-TechnicalMapLine $Lines $Line
        }
    }

    Add-TechnicalMapLine $Lines

    Add-TechnicalMapLine `
        $Lines `
        "> Intent alignment is observational. The Map does not modify Founder Intent."

    # ========================================================
    # CHECKPOINT
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## CHECKPOINT"
        ""
        "- ID: **A.1**"
        "- Name: **Verified Foundation**"
        "- State: **CLOSED**"
        ("- Verified commit: **{0}**" -f $State.Verification.VerifiedCommit)
        ("- Test files: **{0}**" -f $State.Verification.VerifiedTestFiles)
        ("- Tests: **{0}**" -f $State.Verification.VerifiedTests)
    )

    # ========================================================
    # VERIFICATION
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## VERIFICATION"
        ""
        ("- Verified commit: **{0}**" -f $State.Verification.VerifiedCommit)
        ("- Current HEAD: **{0}**" -f $State.Repository.Head)
        ("- Verification state: **{0}**" -f $State.Verification.State)
        ("- Scope: **{0}**" -f $State.Verification.Scope)
        ("- Regression required: **{0}**" -f $State.Verification.RegressionRequired)
        ""
        $FenceText
        "LAST VERIFIED CODE"
        "        v"
        $State.Verification.VerifiedCommit
        "        |"
        "        |  docs/tooling changes do not alter code baseline"
        "        |"
        "        v"
        "CURRENT HEAD"
        $State.Repository.Head
        $Fence
    )

    # ========================================================
    # ACTIVE WORK
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## ACTIVE WORK"
        ""
        "### A.2 - Council Daily Work Continuity"
        ""
        "- State: **READY**"
        "- Objective: turn a completed Daily Work result into a durable checkpoint that can drive the next work intent."
    )

    # ========================================================
    # COUNCIL WORK CHECKPOINT / SECURE RESUME
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## COUNCIL WORK CHECKPOINT / SECURE RESUME"
        ""
        "**Implementation status: code committed; focused tests and build passed; full regression review pending.**"
        ""
        "The continuation path defines a versioned CouncilWorkCheckpoint and browser localStorage persistence. Checkpoints carry resumable request metadata, phase (RUNNING, CONTINUATION_PENDING, COMPLETED, BLOCKED), an authorized Daily Work interpretation summary, authority reasons, evidence provenance, and next-work metadata."
        ""
        "Security properties:"
        "- SecurityContext is not persisted in checkpoint schemas. Activation validates the current in-memory context before reading and publishing a recovery intent, then revalidates immediately before publication."
        "- Raw Reality Inspection payloads and undocumented fields are not persisted. Serialization uses an explicit field whitelist and rejects unsafe request payloads."
        "- Resumable results must match checkpoint/resource provenance and include the canonical BICANH_EVIDENCE_AUTHORITATIVE reason, complete/available authority, and available evidence. Completed and blocked checkpoints are not re-queued."
        "- Runtime listens for SecurityContextManager changes so a checkpoint not resumed during Genesis can be retried when a valid context arrives. A per-runtime root-work guard prevents duplicate publication."
        "- Browser localStorage replaces the single checkpoint key atomically; invalid JSON/schema fails closed. This is browser-origin persistence, not a server-side durable database."
        ""
        "Focused regression files:"
        "- CouncilWorkLoop.test.ts"
        "- BrowserLocalStorageCouncilWorkCheckpointStore.test.ts"
        "- CouncilWorkCheckpointIntentInterpreter.test.ts"
        "- CouncilAutonomousActivation.test.ts"
        "- CouncilAutonomousWorkRuntime.test.ts"
        "- JsonCouncilWorkContinuitySerializer.test.ts"
        "- FileCouncilWorkContinuityStore.test.ts"
        ""
        "Validation gate: focused tests and command-center build passed in the integrated worktree. Full regression and security review remain required before the PR leaves Draft or the production bridge is enabled."
    )
    # ========================================================
    # ARCHITECTURE TRACE
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## ARCHITECTURE TRACE"
        ""
        "| Boundary | State |"
        "|---|---|"
    )

    $ArchitectureRows = @(
        @{
            Name = "Council Daily Work Contract"
            Data = $State.Architecture.Contract
        }
        @{
            Name = "Council Daily Work Invocation"
            Data = $State.Architecture.Invocation
        }
        @{
            Name = "Checkpoint"
            Data = $State.Architecture.Checkpoint
        }
        @{
            Name = "Persistence"
            Data = $State.Architecture.Persistence
        }
        @{
            Name = "Interpretation"
            Data = $State.Architecture.Interpretation
        }
        @{
            Name = "Next Work Intent"
            Data = $State.Architecture.WorkIntent
        }
        @{
            Name = "Autonomous Activation"
            Data = $State.Architecture.Activation
        }
        @{
            Name = "Reality / Evidence"
            Data = $State.Architecture.RealityEvidence
        }
    )

    foreach ($Row in $ArchitectureRows) {
        $Line = "| {0} | {1} |" -f `
            $Row.Name, `
            $Row.Data.State

        Add-TechnicalMapLine $Lines $Line
    }

    Add-TechnicalMapLines $Lines @(
        ""
        "> State semantics: **UNKNOWN -> FOUND -> TRACEABLE -> VERIFIED**."
        ""
        "## ARCHITECTURE EVIDENCE"
    )

    foreach ($Row in $ArchitectureRows) {
        Add-ArchitectureEvidenceSection `
            -Lines $Lines `
            -Name $Row.Name `
            -Data $Row.Data
    }

    # ========================================================
    # INTENT GAP / NEXT ACTION
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## INTENT -> SYSTEM GAP"
        ""
        $State.Intelligence.IntentGap
        ""
        "The Map observes the gap and proposes investigation. It does not decide or mutate Founder Intent."
        ""
        "## NEXT ACTION"
        ""
        ("1. **{0}**" -f $State.Intelligence.NextAction)
        "2. Preserve existing architecture boundaries."
        "3. Implement only the smallest missing A.2 boundary."
        "4. Add targeted verification."
    )

    # ========================================================
    # ACCEPTANCE CRITERIA
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## ACCEPTANCE CRITERIA"
        ""
        "- Completed work produces a durable checkpoint."
        "- Durable persistence is explicitly evidenced."
        "- Verified result survives persistence."
        "- Checkpoint can be interpreted."
        "- Interpretation can produce Next Work Intent."
        "- Next Work Intent enters existing activation."
        "- Reality / Evidence behavior remains intact."
        "- Regression remains GREEN after implementation."
    )

    # ========================================================
    # DECISION LOG
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## DECISION LOG"
        ""
        "- A.1 remains CLOSED against its verified code checkpoint."
        "- Existing architecture must be reused before introducing new abstractions."
        "- Text discovery is not treated as architectural verification."
        "- Architecture state progresses UNKNOWN -> FOUND -> TRACEABLE -> VERIFIED."
        "- Checkpoint and Persistence are distinct boundaries."
        "- Documentation/tooling changes do not automatically invalidate the verified code baseline."
        "- Historical regression results are never silently attributed to newer code."
        "- Founder Intent remains human-owned."
        "- The Map proposes investigation; human decision remains authoritative."
    )

    # ========================================================
    # RISKS
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## RISKS"
        ""
        "- Verification may be historical."
        "- Architecture boundaries marked UNKNOWN require source inspection."
        "- Generic keyword matches are intentionally excluded from architectural proof."
        "- Active Founder Intent may still have unresolved system gaps."
        "- No active blocker is currently recorded."
    )

    # ========================================================
    # SYSTEM LOOP
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## SYSTEM LOOP"
        ""
        $FenceText
        "Current System State"
        "        v"
        "Reality Inspection"
        "        v"
        "Evidence"
        "        v"
        "Interpretation"
        "        v"
        "Next Work Intent"
        "        v"
        "Execution"
        "        v"
        "Verification"
        "        v"
        "Learning"
        "        v"
        "Current System State"
        "        ^"
        $Fence
    )

    # ========================================================
    # MAP PRESENCE
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## MAP PRESENCE"
        ""
        $FenceText
        "OBSERVE"
        "   v"
        "ANALYZE"
        "   v"
        "SURFACE STATE"
        "   v"
        "PROPOSE NEXT ACTION"
        "   v"
        "HUMAN DECISION"
        $Fence
        ""
        "The Map is an observer and technical control surface, not an autonomous architecture modifier."
    )

    # ========================================================
    # REALITY RUNTIME
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## REALITY RUNTIME"
        ""
        $FenceText
        "Playwright"
        "    v"
        "PlaywrightBrowserRuntimeOwner"
        "    v"
        "Reality E2E Target"
        "    v"
        "Evidence / Reality Inspection"
        $Fence
    )

    # ========================================================
    # ARCHITECTURE AREAS
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## ARCHITECTURE AREAS"
    )

    $ArchitecturePaths = @(
        "src/core/council/"
        "src/core/bicanh/"
        "src/core/world/"
        "src/core/agent/"
        "src/ui/mystic-space/"
        "src/test/e2e/"
    )

    foreach ($Path in $ArchitecturePaths) {
        $DisplayPath = Get-TechnicalMapInlineCode $Path

        Add-TechnicalMapLine `
            $Lines `
            ("- {0}" -f $DisplayPath)
    }

    # ========================================================
    # REPOSITORY SNAPSHOT
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## REPOSITORY SNAPSHOT"
        ""
        ("- Branch: **{0}**" -f $State.Repository.Branch)
        ("- HEAD: **{0}**" -f $State.Repository.Head)
        ("- Full HEAD: **{0}**" -f $State.Repository.FullHead)
        ("- Latest commit: **{0}**" -f $State.Repository.LatestCommit)
        ("- Working tree at inspection: **{0}**" -f $State.Repository.WorkingTreeState)
        ""
        "> Repository metadata is a generation-time snapshot."
    )

    # ========================================================
    # ROADMAP
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## PLANNED"
        ""
        "- A.3 - Reality -> Evidence Loop"
        "- A.4 - Evidence -> Decision Loop"
        "- A.5 - Autonomous Continuation"
        "- A.6 - Core / Agent Integration"
        "- A.7 - Mystic Space / 3D Integration"
        "- A.8 - Observability and System State"
        "- A.9 - Architecture Checkpoint"
        ""
        "## DONE"
        ""
        "- A.1 - Verified Foundation"
        "- Playwright Reality runtime navigation stabilization"
        "- Reality evidence URL restoration"
        "- Learning proposal persistence collision fix"
        "- Automated Technical Map"
        "- Founder Intent awareness"
    )

    # ========================================================
    # MAP PURPOSE
    # ========================================================

    Add-TechnicalMapLines $Lines @(
        ""
        "## MAP PURPOSE"
        ""
        "The Map observes repository state, verification state, Founder Intent, architecture boundaries, milestone state, risks, and the next investigation."
        ""
        "Its operating loop is:"
        ""
        $FenceText
        "OBSERVE -> ANALYZE -> SURFACE -> PROPOSE -> HUMAN DECIDES"
        $Fence
        ""
        "> The Map can become a presence in Mystic Space, but its authority remains observational and propositional."
        ""
        "> Update this map at every meaningful architecture checkpoint."
    )

    # ========================================================
    # WRITE
    # ========================================================

    $MapDirectory = Split-Path -Parent $MapPath

    if (-not (Test-Path $MapDirectory)) {
        New-Item `
            -ItemType Directory `
            -Path $MapDirectory `
            -Force |
            Out-Null
    }

    $MapContent = $Lines -join [Environment]::NewLine

    [System.IO.File]::WriteAllText(
        $MapPath,
        $MapContent + [Environment]::NewLine,
        (New-Object System.Text.UTF8Encoding($false))
    )
}