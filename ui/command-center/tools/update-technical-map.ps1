param(
    [string]$MapPath = "docs/architecture/TECHNICAL-MAP.md"
)

$ErrorActionPreference = "Stop"

# ============================================================
# VERIFIED CHECKPOINT
# ============================================================

$VerifiedCommit = "c33d2a62"
$VerifiedTestFiles = "518 / 518 PASS"
$VerifiedTests = "1221 / 1221 PASS"

# ============================================================
# MARKDOWN FORMAT HELPERS
# ============================================================

$Fence = [char]96
$CodeFence = $Fence + $Fence + $Fence
$CodeFenceText = $CodeFence + "text"

# ============================================================
# REPOSITORY INTELLIGENCE
# ============================================================

$Branch = (git branch --show-current).Trim()
$Head = (git rev-parse --short HEAD).Trim()
$FullHead = (git rev-parse HEAD).Trim()
$LatestCommit = (git log -1 --pretty=format:"%h %s").Trim()

$StatusLines = @(git status --short)

$WorkingTreeState = if ($StatusLines.Count -eq 0) {
    "CLEAN"
}
else {
    "MODIFIED"
}

# ============================================================
# CHANGE CLASSIFICATION
# ============================================================

function Test-IsDocumentationOrTooling {
    param(
        [string]$File
    )

    $Normalized = $File -replace "\\", "/"

    return (
        $Normalized -match "(^|/)docs/" -or
        $Normalized -match "(^|/)tools/update-technical-map\.ps1$" -or
        $Normalized -match "\.md$" -or
        $Normalized -match "\.txt$"
    )
}

$WorkingTreeCodeChanges = @(
    $StatusLines |
    ForEach-Object {
        if ($_.Length -lt 4) {
            return
        }

        $Path = $_.Substring(3).Trim()

        if (-not (Test-IsDocumentationOrTooling $Path)) {
            $Path
        }
    }
)

$WorkingTreeDocumentationOnly = (
    $StatusLines.Count -gt 0 -and
    $WorkingTreeCodeChanges.Count -eq 0
)

# ============================================================
# VERIFICATION INTELLIGENCE
# ============================================================

$PostVerificationCommits = @(
    git log "$VerifiedCommit..HEAD" --pretty=format:"%H"
)

$PostVerificationCodeChanges = @()

foreach ($CommitHash in $PostVerificationCommits) {
    $CommitFiles = @(
        git diff-tree --no-commit-id --name-only -r $CommitHash
    )

    foreach ($File in $CommitFiles) {
        if (-not (Test-IsDocumentationOrTooling $File)) {
            $PostVerificationCodeChanges += $File
        }
    }
}

$PostVerificationCodeChanges = @(
    $PostVerificationCodeChanges |
    Sort-Object -Unique
)

$PostVerificationDocsOnly = (
    $PostVerificationCodeChanges.Count -eq 0
)

$VerificationState = if ($Head -eq $VerifiedCommit) {
    "CURRENT"
}
elseif ($PostVerificationDocsOnly) {
    "CURRENT_CODE_BASELINE"
}
else {
    "HISTORICAL"
}

$VerificationScope = if ($Head -eq $VerifiedCommit) {
    "HEAD matches verified checkpoint"
}
elseif ($PostVerificationDocsOnly) {
    "verified code baseline remains unchanged; later changes are documentation/tooling only"
}
else {
    "code changes exist after verified checkpoint"
}

$RegressionRequired = if ($PostVerificationCodeChanges.Count -gt 0) {
    "YES"
}
else {
    "NO"
}

# ============================================================
# FOUNDER INTENT
# ============================================================

$FounderIntentPath = "docs/architecture/FOUNDER-INTENT.md"

$FounderIntentState = "NOT_DEFINED"
$FounderIntentStatement = "Founder Intent statement is not defined."

if (Test-Path $FounderIntentPath) {
    $IntentLines = @(
        Get-Content $FounderIntentPath -ErrorAction SilentlyContinue
    )

    $StatusLine = $IntentLines |
        Where-Object {
            $_ -match "^\s*-\s*Status\s*:"
        } |
        Select-Object -First 1

    $StatementLine = $IntentLines |
        Where-Object {
            $_ -match "^\s*-\s*Statement\s*:"
        } |
        Select-Object -First 1

    $IntentStatus = "NOT_DEFINED"

    if ($StatusLine) {
        $IntentStatus = (
            $StatusLine -replace "^\s*-\s*Status\s*:\s*", ""
        ).Trim()

        $IntentStatus = $IntentStatus `
            -replace "\*\*", "" `
            -replace "`"", ""
    }

    $StatementValue = ""

    if ($StatementLine) {
        $StatementValue = (
            $StatementLine -replace "^\s*-\s*Statement\s*:\s*", ""
        ).Trim()
    }

    if (
        $IntentStatus -eq "ACTIVE" -and
        -not [string]::IsNullOrWhiteSpace($StatementValue)
    ) {
        $FounderIntentState = "ACTIVE"
        $FounderIntentStatement = $StatementValue
    }
    elseif (
        $IntentStatus -eq "DRAFT"
    ) {
        $FounderIntentState = "DRAFT"

        if ([string]::IsNullOrWhiteSpace($StatementValue)) {
            $FounderIntentStatement = "Founder Intent draft exists without a statement."
        }
        else {
            $FounderIntentStatement = $StatementValue
        }
    }
    else {
        $FounderIntentState = "NOT_DEFINED"
        $FounderIntentStatement = "Founder Intent source exists, but no active statement is defined."
    }
}

# ============================================================
# ARCHITECTURE DISCOVERY
# ============================================================

function Get-SourceFiles {
    return @(
        Get-ChildItem `
            -Path "src" `
            -Recurse `
            -File `
            -ErrorAction SilentlyContinue
    )
}

$SourceFiles = Get-SourceFiles

function Test-ExactSourcePattern {
    param(
        [string]$Pattern
    )

    $Matches = @(
        $SourceFiles |
        Select-String `
            -Pattern $Pattern `
            -SimpleMatch `
            -ErrorAction SilentlyContinue
    )

    return ($Matches.Count -gt 0)
}

function Test-ArchitectureBoundary {
    param(
        [string[]]$ExactPatterns,
        [string[]]$ExpectedPathPatterns
    )

    $PatternMatches = 0
    $PathMatches = 0

    foreach ($Pattern in $ExactPatterns) {
        if (Test-ExactSourcePattern $Pattern) {
            $PatternMatches++
        }
    }

    foreach ($PathPattern in $ExpectedPathPatterns) {
        $PathMatches += @(
            $SourceFiles |
            Where-Object {
                (
                    ($_.FullName -replace "\\", "/") -match $PathPattern
                )
            }
        ).Count
    }

    if ($PatternMatches -eq 0) {
        return "UNKNOWN"
    }

    if ($PatternMatches -eq 1 -and $PathMatches -eq 0) {
        return "FOUND"
    }

    if ($PatternMatches -ge 2 -or $PathMatches -gt 0) {
        return "TRACEABLE"
    }

    return "FOUND"
}

$ContractState = Test-ArchitectureBoundary `
    @(
        "CouncilDailyWorkContract"
    ) `
    @(
        "src/core/bicanh/consultation/daily/"
    )

$InvocationState = Test-ArchitectureBoundary `
    @(
        "CouncilDailyWorkInvocation"
    ) `
    @(
        "src/core/bicanh/consultation/daily/"
    )

$InterpretationState = Test-ArchitectureBoundary `
    @(
        "CouncilDailyWorkInterpretation",
        "CouncilDailyWorkInterpretationContract"
    ) `
    @(
        "src/core/bicanh/consultation/daily/"
    )

$CheckpointState = Test-ArchitectureBoundary `
    @(
        "Checkpoint",
        "checkpoint"
    ) `
    @(
        "checkpoint",
        "persistence"
    )

$WorkIntentState = Test-ArchitectureBoundary `
    @(
        "WorkIntent"
    ) `
    @(
        "intent",
        "daily"
    )

# IMPORTANT:
# Never use generic "Activation" as architectural evidence.
$ActivationState = Test-ArchitectureBoundary `
    @(
        "AutonomousActivation"
    ) `
    @(
        "activation"
    )

$EvidenceState = Test-ArchitectureBoundary `
    @(
        "RealityInspectionReport",
        "EvidenceDecisionContext"
    ) `
    @(
        "reality",
        "evidence"
    )

# ============================================================
# VERIFIED ARCHITECTURE EVIDENCE
# ============================================================

# The verified checkpoint proves the existing foundation,
# but it does NOT automatically prove future A.2 boundaries.

$VerifiedBoundaryNames = @(
    "Council Daily Work Contract",
    "Council Daily Work Invocation"
)

function Promote-VerifiedBoundary {
    param(
        [string]$Name,
        [string]$CurrentState
    )

    if (
        $Head -eq $VerifiedCommit -and
        $VerifiedBoundaryNames -contains $Name -and
        $CurrentState -ne "UNKNOWN"
    ) {
        return "VERIFIED"
    }

    return $CurrentState
}

$ContractState = Promote-VerifiedBoundary `
    "Council Daily Work Contract" `
    $ContractState

$InvocationState = Promote-VerifiedBoundary `
    "Council Daily Work Invocation" `
    $InvocationState

# ============================================================
# ARCHITECTURE INTELLIGENCE
# ============================================================

$TraceStates = @(
    $ContractState,
    $InvocationState,
    $CheckpointState,
    $InterpretationState,
    $WorkIntentState,
    $ActivationState
)

$UnknownBoundaries = @(
    $TraceStates |
    Where-Object {
        $_ -eq "UNKNOWN"
    }
)

$VerifiedBoundaries = @(
    $TraceStates |
    Where-Object {
        $_ -eq "VERIFIED"
    }
)

$TraceableBoundaries = @(
    $TraceStates |
    Where-Object {
        $_ -eq "TRACEABLE"
    }
)

$ArchitectureCompleteness = if (
    $UnknownBoundaries.Count -eq 0 -and
    $TraceableBoundaries.Count -eq 0
) {
    "VERIFIED"
}
elseif (
    $UnknownBoundaries.Count -eq 0
) {
    "TRACEABLE"
}
elseif (
    $UnknownBoundaries.Count -le 2
) {
    "PARTIAL"
}
else {
    "INCOMPLETE"
}

$MapIntelligenceState = if (
    $ArchitectureCompleteness -eq "VERIFIED"
) {
    "VERIFIED"
}
elseif (
    $ArchitectureCompleteness -eq "TRACEABLE"
) {
    "TRACEABLE — REVIEW REQUIRED"
}
elseif (
    $ArchitectureCompleteness -eq "PARTIAL"
) {
    "PARTIAL — INVESTIGATION REQUIRED"
}
else {
    "DISCOVERY REQUIRED"
}

# ============================================================
# INTENT → SYSTEM GAP
# ============================================================

$IntentGap = if (
    $FounderIntentState -eq "NOT_DEFINED"
) {
    "Founder Intent source exists, but no active Intent statement is defined."
}
elseif (
    $FounderIntentState -eq "DRAFT"
) {
    "Founder Intent is drafted but not yet active."
}
elseif (
    $WorkIntentState -eq "UNKNOWN"
) {
    "Active Founder Intent exists, but no traceable Next Work Intent boundary was detected."
}
elseif (
    $CheckpointState -eq "UNKNOWN"
) {
    "Active Founder Intent exists, but durable checkpoint/persistence boundary remains unknown."
}
elseif (
    $InterpretationState -eq "UNKNOWN"
) {
    "Active Founder Intent exists, but interpretation boundary remains unknown."
}
else {
    "No immediate Intent → System gap detected by current structural scan."
}

# ============================================================
# NEXT ACTION INTELLIGENCE
# ============================================================

if (
    $FounderIntentState -eq "NOT_DEFINED"
) {
    $NextAction = (
        "Define Founder Intent statement before encoding new A.2 assumptions"
    )
}
elseif (
    $FounderIntentState -eq "DRAFT"
) {
    $NextAction = (
        "Review and activate Founder Intent before encoding new A.2 assumptions"
    )
}
elseif (
    $CheckpointState -eq "UNKNOWN"
) {
    $NextAction = "Inspect existing checkpoint / persistence boundary"
}
elseif (
    $InterpretationState -eq "UNKNOWN"
) {
    $NextAction = "Trace existing Daily Work interpretation boundary"
}
elseif (
    $WorkIntentState -eq "UNKNOWN"
) {
    $NextAction = "Trace existing Next Work Intent boundary"
}
elseif (
    $ActivationState -eq "UNKNOWN"
) {
    $NextAction = "Trace existing Autonomous Activation boundary"
}
else {
    $NextAction = "Define smallest A.2 implementation boundary"
}

# ============================================================
# WRITE MAP
# ============================================================

$MapDirectory = Split-Path -Parent $MapPath

if (-not (Test-Path $MapDirectory)) {
    New-Item `
        -ItemType Directory `
        -Path $MapDirectory `
        -Force |
        Out-Null
}

$Lines = @(
    "# MysticOS Technical Map v5.1",
    "",
    "> Living technical intelligence surface for the MysticOS build loop.",
    "",
    "## MACHINE STATE",
    "",
    $CodeFenceText,
    "STATE: A.2_READY",
    "CHECKPOINT: A.1_CLOSED",
    "FOUNDER_INTENT: $FounderIntentState",
    "VERIFICATION: $VerificationState",
    "ARCHITECTURE: $ArchitectureCompleteness",
    "INTELLIGENCE: $MapIntelligenceState",
    "BLOCKED: NONE_RECORDED",
    "NEXT: $NextAction",
    "REGRESSION_REQUIRED: $RegressionRequired",
    $CodeFence,
    "",
    "## MAP INTELLIGENCE",
    "",
    "- Repository: **$WorkingTreeState**",
    "- Verification: **$VerificationState**",
    "- Verification scope: **$VerificationScope**",
    "- Founder Intent: **$FounderIntentState**",
    "- Active milestone: **A.2 — Council Daily Work Continuity**",
    "- Architecture state: **$ArchitectureCompleteness**",
    "- Intelligence state: **$MapIntelligenceState**",
    "- Intent → System gap: **$IntentGap**",
    "- Next action: **$NextAction**",
    "- Full regression required: **$RegressionRequired**",
    "",
    "## FOUNDER INTENT",
    "",
    "- Source: ``$FounderIntentPath``",
    "- State: **$FounderIntentState**",
    "- Observation: **$FounderIntentStatement**",
    "",
    "> Founder Intent is human-owned. The Technical Map may analyze it, but must never autonomously modify it.",
    "",
    "## CHECKPOINT",
    "",
    "- ID: **A.1**",
    "- Name: **Verified Foundation**",
    "- State: **CLOSED**",
    "- Verified commit: **$VerifiedCommit**",
    "- Test files: **$VerifiedTestFiles**",
    "- Tests: **$VerifiedTests**",
    "",
    "## VERIFICATION",
    "",
    "- Verified commit: **$VerifiedCommit**",
    "- Current HEAD: **$Head**",
    "- Verification state: **$VerificationState**",
    "- Scope: **$VerificationScope**",
    "- Regression required: **$RegressionRequired**",
    "",
    $CodeFenceText,
    "LAST VERIFIED CODE",
    "        ↓",
    "$VerifiedCommit",
    "        │",
    "        │  docs/tooling changes do not alter code baseline",
    "        │",
    "        ▼",
    "CURRENT HEAD",
    "$Head",
    $CodeFence,
    "",
    "## ACTIVE WORK",
    "",
    "### A.2 — Council Daily Work Continuity",
    "",
    "- State: **READY**",
    "- Objective: turn a completed Daily Work result into a durable checkpoint that can drive the next work intent.",
    "",
    "## ARCHITECTURE TRACE",
    "",
    "| Boundary | State |",
    "|---|---|",
    "| Council Daily Work Contract | $ContractState |",
    "| Council Daily Work Invocation | $InvocationState |",
    "| Checkpoint / Persistence | $CheckpointState |",
    "| Interpretation | $InterpretationState |",
    "| Next Work Intent | $WorkIntentState |",
    "| Autonomous Activation | $ActivationState |",
    "| Reality / Evidence | $EvidenceState |",
    "",
    "> State semantics: **UNKNOWN → FOUND → TRACEABLE → VERIFIED**.",
    "",
    "### A.2 Trace",
    "",
    $CodeFenceText,
    "Completed Work",
    "      ↓",
    "Checkpoint",
    "      ↓",
    "Interpretation",
    "      ↓",
    "Next Work Intent",
    "      ↓",
    "Activation",
    $CodeFence,
    "",
    "## INTENT → SYSTEM GAP",
    "",
    "$IntentGap",
    "",
    "The Map observes the gap and proposes investigation. It does not decide or mutate Founder Intent.",
    "",
    "## NEXT ACTION",
    "",
    "1. **$NextAction**",
    "2. Preserve existing architecture boundaries.",
    "3. Implement only the smallest missing A.2 boundary.",
    "4. Add targeted verification.",
    "",
    "## ACCEPTANCE CRITERIA",
    "",
    "- Completed work produces a durable checkpoint.",
    "- Verified result survives persistence.",
    "- Checkpoint can be interpreted.",
    "- Interpretation can produce Next Work Intent.",
    "- Next Work Intent enters existing activation.",
    "- Reality / Evidence behavior remains intact.",
    "- Regression remains GREEN after implementation.",
    "",
    "## DECISION LOG",
    "",
    "- A.1 remains CLOSED against its historical verified commit.",
    "- Existing architecture must be reused before introducing abstractions.",
    "- Text discovery is not treated as architectural verification.",
    "- Architecture state progresses UNKNOWN → FOUND → TRACEABLE → VERIFIED.",
    "- Documentation/tooling changes do not automatically invalidate the verified code baseline.",
    "- Historical regression results are never silently attributed to newer code.",
    "- Founder Intent remains human-owned.",
    "- The Map proposes the next investigation; human decision remains authoritative.",
    "",
    "## RISKS",
    "",
    "- Verification may be historical.",
    "- Architecture boundaries marked UNKNOWN require source inspection.",
    "- Generic keyword matches are intentionally excluded from architectural proof.",
    "- No active blocker is currently recorded.",
    "",
    "## SYSTEM LOOP",
    "",
    $CodeFenceText,
    "Current System State",
    "        ↓",
    "Reality Inspection",
    "        ↓",
    "Evidence",
    "        ↓",
    "Interpretation",
    "        ↓",
    "Next Work Intent",
    "        ↓",
    "Execution",
    "        ↓",
    "Verification",
    "        ↓",
    "Learning",
    "        ↓",
    "Current System State'",
    "        ↺",
    $CodeFence,
    "",
    "## MAP PRESENCE",
    "",
    $CodeFenceText,
    "OBSERVE",
    "   ↓",
    "ANALYZE",
    "   ↓",
    "SURFACE STATE",
    "   ↓",
    "PROPOSE NEXT ACTION",
    "   ↓",
    "HUMAN DECISION",
    $CodeFence,
    "",
    "The Map is an observer and technical control surface, not an autonomous architecture modifier.",
    "",
    "## REALITY RUNTIME",
    "",
    $CodeFenceText,
    "Playwright",
    "    ↓",
    "PlaywrightBrowserRuntimeOwner",
    "    ↓",
    "Reality E2E Target",
    "    ↓",
    "Evidence / Reality Inspection",
    $CodeFence,
    "",
    "## ARCHITECTURE AREAS",
    "",
    "- ``src/core/council/``",
    "- ``src/core/bicanh/``",
    "- ``src/core/world/``",
    "- ``src/core/agent/``",
    "- ``src/ui/mystic-space/``",
    "- ``src/test/e2e/``",
    "",
    "## REPOSITORY SNAPSHOT",
    "",
    "- Branch: **$Branch**",
    "- HEAD: **$Head**",
    "- Full HEAD: **$FullHead**",
    "- Latest commit: **$LatestCommit**",
    "- Working tree at inspection: **$WorkingTreeState**",
    "",
    "> Repository metadata is a generation-time snapshot.",
    "",
    "## PLANNED",
    "",
    "- A.3 — Reality → Evidence Loop",
    "- A.4 — Evidence → Decision Loop",
    "- A.5 — Autonomous Continuation",
    "- A.6 — Core / Agent Integration",
    "- A.7 — Mystic Space / 3D Integration",
    "- A.8 — Observability and System State",
    "- A.9 — Architecture Checkpoint",
    "",
    "## DONE",
    "",
    "- A.1 — Verified Foundation",
    "- Playwright Reality runtime navigation stabilization",
    "- Reality evidence URL restoration",
    "- Learning proposal persistence collision fix",
    "- Automated Technical Map",
    "",
    "## MAP PURPOSE",
    "",
    "The Map observes repository state, verification state, Founder Intent, architecture boundaries, milestone state, risks, and the next investigation.",
    "",
    "Its operating loop is:",
    "",
    $CodeFenceText,
    "OBSERVE → ANALYZE → SURFACE → PROPOSE → HUMAN DECIDES",
    $CodeFence,
    "",
    "> The Map can become a presence in Mystic Space, but its authority remains observational and propositional.",
    "",
    "> Update this map at every meaningful architecture checkpoint."
)

# ============================================================
# WRITE MAP WITHOUT AN EXTRA BLANK LINE AT EOF
# ============================================================

$MapContent = $Lines -join [Environment]::NewLine
[System.IO.File]::WriteAllText(
    (Resolve-Path $MapPath),
    $MapContent + [Environment]::NewLine,
    (New-Object System.Text.UTF8Encoding($true))
)

# ============================================================
# SUMMARY
# ============================================================

Write-Host ""
Write-Host "============================================================"
Write-Host "MysticOS Technical Map v5.1 — TECHNICAL INTELLIGENCE"
Write-Host "============================================================"
Write-Host "Branch       : $Branch"
Write-Host "HEAD         : $Head"
Write-Host "Repository   : $WorkingTreeState"
Write-Host "Founder      : $FounderIntentState"
Write-Host "Verification : $VerificationState"
Write-Host "Architecture : $ArchitectureCompleteness"
Write-Host "Intelligence : $MapIntelligenceState"
Write-Host "Next action  : $NextAction"
Write-Host "Regression   : $RegressionRequired"
Write-Host "============================================================"