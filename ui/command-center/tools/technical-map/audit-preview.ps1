
[CmdletBinding()]
param(
    [string]$MapPath = "docs/architecture/TECHNICAL-MAP.md"
)

$ErrorActionPreference = "Stop"
$Failures = [System.Collections.Generic.List[string]]::new()
$PreviewPath = $null
$OriginalLocation = Get-Location
$LocationPushed = $false

function Add-AuditCheck {
    param(
        [string]$Name,
        [bool]$Passed,
        [string]$Detail
    )

    if ($Passed) {
        Write-Host "[PASS] $Name - $Detail" -ForegroundColor Green
    }
    else {
        Write-Host "[FAIL] $Name - $Detail" -ForegroundColor Red
        $Failures.Add("$Name : $Detail")
    }
}

function Get-AuditEvidenceCount {
    param(
        [Parameter(Mandatory = $true)]
        [object]$Verification
    )

    $CandidateNames = [System.Collections.Generic.List[string]]::new()
    $CandidateCounts = [System.Collections.Generic.List[object]]::new()
    $AvailableNames = [System.Collections.Generic.List[string]]::new()

    # Support both dictionaries and PowerShell objects.
    if ($Verification -is [System.Collections.IDictionary]) {
        foreach ($Key in $Verification.Keys) {
            $Name = [string]$Key
            $AvailableNames.Add($Name)

            if (
                $Name -match '(?i)(evidence|regression)' -and
                $Name -match '(?i)(count|evidence|regression)'
            ) {
                $Value = $Verification[$Key]

                if (
                    $null -ne $Value -and
                    $Value -isnot [string] -and
                    $Value -is [System.Collections.IEnumerable]
                ) {
                    $Items = @(
                        $Value | Where-Object { $null -ne $_ }
                    )

                    $CandidateNames.Add($Name)
                    $CandidateCounts.Add($Items.Count)
                }
                elseif (
                    $Value -is [byte] -or
                    $Value -is [int16] -or
                    $Value -is [int32] -or
                    $Value -is [int64] -or
                    $Value -is [long]
                ) {
                    if ($Name -match '(?i)count') {
                        $CandidateNames.Add($Name)
                        $CandidateCounts.Add([int]$Value)
                    }
                }
            }
        }
    }
    else {
        foreach ($Property in $Verification.PSObject.Properties) {
            $Name = [string]$Property.Name
            $AvailableNames.Add($Name)

            if (
                $Name -match '(?i)(evidence|regression)' -and
                $Name -match '(?i)(count|evidence|regression)'
            ) {
                $Value = $Property.Value

                if (
                    $null -ne $Value -and
                    $Value -isnot [string] -and
                    $Value -is [System.Collections.IEnumerable]
                ) {
                    $Items = @(
                        $Value | Where-Object { $null -ne $_ }
                    )

                    $CandidateNames.Add($Name)
                    $CandidateCounts.Add($Items.Count)
                }
                elseif (
                    $Name -match '(?i)count' -and
                    $null -ne $Value
                ) {
                    $ParsedCount = 0

                    if (
                        [int]::TryParse(
                            [string]$Value,
                            [ref]$ParsedCount
                        )
                    ) {
                        $CandidateNames.Add($Name)
                        $CandidateCounts.Add($ParsedCount)
                    }
                }
            }
        }
    }

    if ($CandidateCounts.Count -eq 1) {
        return [pscustomobject]@{
            Known      = $true
            Count      = [int]$CandidateCounts[0]
            Source     = $CandidateNames[0]
            Properties = ($AvailableNames -join ", ")
        }
    }

    if ($CandidateCounts.Count -gt 1) {
        # Multiple possible sources are safe only when they agree.
        $DistinctCounts = @(
            $CandidateCounts | Select-Object -Unique
        )

        if ($DistinctCounts.Count -eq 1) {
            return [pscustomobject]@{
                Known      = $true
                Count      = [int]$DistinctCounts[0]
                Source     = ($CandidateNames -join ", ")
                Properties = ($AvailableNames -join ", ")
            }
        }
    }

    return [pscustomobject]@{
        Known      = $false
        Count      = -1
        Source     = "Could not uniquely identify the evidence collection/count"
        Properties = ($AvailableNames -join ", ")
    }
}

try {
    $ModuleRoot = $PSScriptRoot

    foreach ($RequiredFile in @(
        "config.ps1",
        "repository.ps1",
        "verification.ps1",
        "intent.ps1",
        "architecture.ps1",
        "intelligence.ps1",
        "governance-boundaries.ps1",
        "renderer.ps1"
    )) {
        $RequiredPath = Join-Path $ModuleRoot $RequiredFile

        if (-not (Test-Path -LiteralPath $RequiredPath -PathType Leaf)) {
            throw "Required module missing: $RequiredPath"
        }
    }

    # Load configuration.
    . (Join-Path $ModuleRoot "config.ps1")
    $Config = Get-TechnicalMapConfig -MapPath $MapPath

    if ([string]::IsNullOrWhiteSpace([string]$Config.RepoRoot)) {
        throw "Configuration did not provide RepoRoot."
    }

    if ([string]::IsNullOrWhiteSpace([string]$Config.MapPath)) {
        throw "Configuration did not provide MapPath."
    }

    $RepoRootPath = (Resolve-Path -LiteralPath $Config.RepoRoot).Path

    # Resolve the real map path without modifying it.
    if ([System.IO.Path]::IsPathRooted([string]$Config.MapPath)) {
        $CandidateMapPath = [string]$Config.MapPath
    }
    else {
        $CandidateMapPath = Join-Path $RepoRootPath ([string]$Config.MapPath)
    }

    if (-not (Test-Path -LiteralPath $CandidateMapPath -PathType Leaf)) {
        # Also try the caller-supplied path relative to the repository root.
        if ([System.IO.Path]::IsPathRooted($MapPath)) {
            $CandidateMapPath = $MapPath
        }
        else {
            $CandidateMapPath = Join-Path $RepoRootPath $MapPath
        }
    }

    if (-not (Test-Path -LiteralPath $CandidateMapPath -PathType Leaf)) {
        throw "Real Technical Map not found: $CandidateMapPath"
    }

    $RealMapPath = (Resolve-Path -LiteralPath $CandidateMapPath).Path

    Push-Location -LiteralPath $RepoRootPath
    $LocationPushed = $true

    # Load the modules only after entering the repository root.
    . (Join-Path $ModuleRoot "repository.ps1")
    . (Join-Path $ModuleRoot "verification.ps1")
    . (Join-Path $ModuleRoot "intent.ps1")
    . (Join-Path $ModuleRoot "architecture.ps1")
    . (Join-Path $ModuleRoot "intelligence.ps1")
    . (Join-Path $ModuleRoot "governance-boundaries.ps1")
    . (Join-Path $ModuleRoot "renderer.ps1")

    # Capture the original map hash before generating a separate preview.
    $OriginalHash = (
        Get-FileHash -LiteralPath $RealMapPath -Algorithm SHA256
    ).Hash

    $Repository = Get-TechnicalMapRepositoryState `
        -RepoRoot $RepoRootPath

    # Regression guard: verify the map's status entry is absent from the
    # relevant snapshot, even when Git reports paths from the work-tree root.
    $MapRelativePath = "docs/architecture/TECHNICAL-MAP.md"
    $GitPrefix = (
        git -C $RepoRootPath rev-parse --show-prefix
    ).Trim() -replace "\\", "/"
    $MapRepositoryPath = if (
        [string]::IsNullOrWhiteSpace($GitPrefix)
    ) {
        $MapRelativePath
    }
    else {
        Normalize-TechnicalMapPath (
            Join-Path $GitPrefix $MapRelativePath
        )
    }
    $MapStatusPaths = @(
        $MapRelativePath
        $MapRepositoryPath
    ) | Select-Object -Unique

    $MapStatusEntries = @(
        $Repository.StatusLines |
        Where-Object {
            (Get-TechnicalMapStatusPath $_) -in $MapStatusPaths
        }
    )
    $MapSelfIncluded = @(
        $Repository.RelevantStatusLines |
        Where-Object {
            (Get-TechnicalMapStatusPath $_) -in $MapStatusPaths
        }
    ).Count -gt 0

    Add-AuditCheck `
        -Name "Technical Map self-reference" `
        -Passed (-not $MapSelfIncluded) `
        -Detail (
            "Map status entries detected: $($MapStatusEntries.Count); " +
            "relevant entries after exclusion: $($Repository.RelevantStatusLines.Count)."
        )

    $Verification = Get-TechnicalMapVerificationState `
        -RepoRoot $RepoRootPath `
        -Config $Config `
        -Repository $Repository

    $Intent = Get-TechnicalMapIntentState `
        -IntentPath $Config.FounderIntentPath

    $Architecture = Get-TechnicalMapArchitectureState `
        -RepoRoot $RepoRootPath `
        -Verification $Verification

    $GovernanceEvidence = Get-TechnicalMapGovernanceBoundaryEvidence -RepoRoot $RepoRootPath -CurrentCommit $Repository.FullHead -RegistryPath $Config.GovernanceEvidencePath -RequiredBoundaries $Intent.RequiredBoundaries
    $GovernanceCoverageState = Get-TechnicalMapGovernanceCoverageState -Evidence $GovernanceEvidence

    $Intelligence = Get-TechnicalMapIntelligence `
        -Repository $Repository `
        -Verification $Verification `
        -Intent $Intent `
        -Architecture $Architecture

    $State = [ordered]@{
        Config       = $Config
        Repository   = $Repository
        Verification = $Verification
        Intent       = $Intent
        Architecture = $Architecture
        Intelligence = $Intelligence
        GovernanceEvidence = $GovernanceEvidence
        GovernanceCoverageState = $GovernanceCoverageState
    }

    # The renderer writes only to a uniquely named temporary file.
    $TempRoot = [System.IO.Path]::GetTempPath()

    $PreviewPath = Join-Path $TempRoot (
        "MysticOS-TECHNICAL-MAP-audit-" +
        [guid]::NewGuid().ToString("N") + ".md"
    )

    Write-TechnicalMap -State $State -MapPath $PreviewPath

    if (-not (Test-Path -LiteralPath $PreviewPath -PathType Leaf)) {
        throw "Renderer did not create the preview file."
    }

    # Regression guard: the renderer must match the repository's UTF-8
    # no-BOM convention so every regeneration does not dirty the first line.
    $PreviewBytes = [System.IO.File]::ReadAllBytes($PreviewPath)
    $PreviewHasUtf8Bom = (
        $PreviewBytes.Length -ge 3 -and
        $PreviewBytes[0] -eq 0xEF -and
        $PreviewBytes[1] -eq 0xBB -and
        $PreviewBytes[2] -eq 0xBF
    )

    Add-AuditCheck `
        -Name "Technical Map UTF-8 encoding" `
        -Passed (-not $PreviewHasUtf8Bom) `
        -Detail "Preview is UTF-8 without BOM: $(-not $PreviewHasUtf8Bom)"

    $PreviewLines = @(Get-Content -LiteralPath $PreviewPath)

    $GovernanceHeadingIndexes = @(
        for ($i = 0; $i -lt $PreviewLines.Count; $i++) {
            if ($PreviewLines[$i].Trim() -eq "## GOVERNANCE BOUNDARY EVIDENCE") {
                $i
            }
        }
    )
    $GovernanceHeadingFound = ($GovernanceHeadingIndexes.Count -eq 1)
    $GovernanceRenderedRows = 0

    if ($GovernanceHeadingFound) {
        $GovernanceSectionStart = $GovernanceHeadingIndexes[0] + 1
        $GovernanceSectionEnd = $PreviewLines.Count

        for ($i = $GovernanceSectionStart; $i -lt $PreviewLines.Count; $i++) {
            if ($PreviewLines[$i] -match '^\s*#{1,6}\s+') {
                $GovernanceSectionEnd = $i
                break
            }
        }

        $GovernanceRenderedRows = @(
            for ($i = $GovernanceSectionStart; $i -lt $GovernanceSectionEnd; $i++) {
                if ($PreviewLines[$i] -match '^\| RB-\d{2} ') {
                    $PreviewLines[$i]
                }
            }
        ).Count
    }

    Add-AuditCheck -Name "Governance section rendering" -Passed $GovernanceHeadingFound -Detail "Dedicated governance section is present exactly once."
    Add-AuditCheck -Name "Governance boundary rendering" -Passed ($GovernanceRenderedRows -eq 7) -Detail "Rendered RB rows in dedicated section: $GovernanceRenderedRows; expected: 7."

    # ------------------------------------------------------------
    # CHECK 1: Founder Intent remains DEFINED.
    # Never activate or modify Founder Intent from this audit.
    # ------------------------------------------------------------

    Add-AuditCheck `
        -Name "Founder Intent state" `
        -Passed ($Intent.State -eq "DEFINED") `
        -Detail "Actual state: $($Intent.State)"

    # ------------------------------------------------------------
    # CHECK 2: Multiline Statement is rendered.
    # Skip blank lines after the heading and find actual content.
    # ------------------------------------------------------------

    $StatementHeading = -1

    for ($i = 0; $i -lt $PreviewLines.Count; $i++) {
        if ($PreviewLines[$i].Trim() -eq "- Statement:") {
            $StatementHeading = $i
            break
        }
    }

    $StatementContentFound = $false

    if ($StatementHeading -ge 0) {
        $StatementSearchEnd = [Math]::Min(
            $StatementHeading + 40,
            $PreviewLines.Count
        )

        for (
            $i = $StatementHeading + 1;
            $i -lt $StatementSearchEnd;
            $i++
        ) {
            $Line = $PreviewLines[$i]

            if ($Line -match '^\s*#{1,6}\s+') {
                break
            }

            if (
                -not [string]::IsNullOrWhiteSpace($Line) -and
                $Line.Trim() -ne "- Statement:"
            ) {
                $StatementContentFound = $true
                break
            }
        }
    }

    $StatementPresent = (
        -not [string]::IsNullOrWhiteSpace([string]$Intent.Statement) -and
        $StatementHeading -ge 0 -and
        $StatementContentFound
    )

    Add-AuditCheck `
        -Name "Statement rendering" `
        -Passed $StatementPresent `
        -Detail "Multiline Statement heading and non-empty content checked."

    # ------------------------------------------------------------
    # CHECK 3: Regression Evidence heading and Markdown table.
    # ------------------------------------------------------------

    $HeadingIndex = -1

    for ($i = 0; $i -lt $PreviewLines.Count; $i++) {
        if (
            $PreviewLines[$i] -match
            '(?i)^\s*#{1,6}\s+REGRESSION EVIDENCE\s*$'
        ) {
            $HeadingIndex = $i
            break
        }
    }

    $TableLines = [System.Collections.Generic.List[string]]::new()

    if ($HeadingIndex -ge 0) {
        $TableStarted = $false

        for (
            $i = $HeadingIndex + 1;
            $i -lt $PreviewLines.Count;
            $i++
        ) {
            $Line = $PreviewLines[$i]

            if ($Line -match '^\s*\|') {
                $TableStarted = $true
                $TableLines.Add($Line)
                continue
            }

            if ($TableStarted) {
                break
            }
        }
    }

    $HeaderValid = (
        $TableLines.Count -ge 2 -and
        $TableLines[0] -match '^\s*\|' -and
        $TableLines[1] -match '^\s*\|[\s|:-]+\|\s*$'
    )

    Add-AuditCheck `
        -Name "Regression Evidence heading" `
        -Passed ($HeadingIndex -ge 0) `
        -Detail "Section lookup completed."

    Add-AuditCheck `
        -Name "Regression Evidence table structure" `
        -Passed $HeaderValid `
        -Detail "Pipe lines found: $($TableLines.Count)"

    # ------------------------------------------------------------
    # CHECK 4: Compare table data rows against verification state.
    # Discover the actual evidence collection/count property instead
    # of assuming one fixed property name.
    # ------------------------------------------------------------

    $EvidenceInfo = Get-AuditEvidenceCount -Verification $Verification

    $ExpectedRows = [int]$EvidenceInfo.Count
    $ActualRows = 0

    if ($HeaderValid) {
        # Two non-data lines: Markdown header and separator.
        $ActualRows = $TableLines.Count - 2
    }

    $CountMatches = (
        $EvidenceInfo.Known -and
        $ExpectedRows -ge 0 -and
        $ActualRows -eq $ExpectedRows
    )

    $EvidenceDetail = (
        "Expected: $ExpectedRows; actual: $ActualRows; " +
        "source: $($EvidenceInfo.Source)"
    )

    if (-not $EvidenceInfo.Known) {
        $EvidenceDetail += (
            "; available verification properties: " +
            $EvidenceInfo.Properties
        )
    }

    Add-AuditCheck `
        -Name "Regression Evidence row count" `
        -Passed $CountMatches `
        -Detail $EvidenceDetail

    # Governance boundaries are evaluated independently from A.2 Architecture.
    $GovernanceIds = @($GovernanceEvidence | ForEach-Object { $_.BoundaryId } | Sort-Object -Unique)
    $GovernanceCatalogValid = ($GovernanceIds.Count -eq 7 -and $GovernanceEvidence.Count -eq 7)
    Add-AuditCheck -Name "Governance boundary catalog" -Passed $GovernanceCatalogValid -Detail "Unique RB entries: $($GovernanceIds.Count); expected: 7."

    $GovernanceStatesValid = @($GovernanceEvidence | Where-Object { $_.State -notin @("UNKNOWN", "FOUND", "TRACEABLE", "VERIFIED") }).Count -eq 0
    Add-AuditCheck -Name "Governance evidence states" -Passed $GovernanceStatesValid -Detail "Only UNKNOWN/FOUND/TRACEABLE/VERIFIED states are accepted."

    $GovernanceTestPath = Join-Path $ModuleRoot "governance-boundaries.tests.ps1"
    & powershell.exe -NoProfile -File $GovernanceTestPath
    $GovernanceTestsPassed = ($LASTEXITCODE -eq 0)
    Add-AuditCheck -Name "Governance resolver tests" -Passed $GovernanceTestsPassed -Detail "Focused resolver state-transition tests completed."

    # ------------------------------------------------------------
    # CHECK 5: The real Technical Map must remain byte-for-byte
    # unchanged while the preview is generated.
    # ------------------------------------------------------------

    $FinalHash = (
        Get-FileHash -LiteralPath $RealMapPath -Algorithm SHA256
    ).Hash

    $MapUnchanged = ($OriginalHash -eq $FinalHash)

    Add-AuditCheck `
        -Name "Real Technical Map integrity" `
        -Passed $MapUnchanged `
        -Detail "SHA-256 unchanged: $MapUnchanged"

    # ------------------------------------------------------------
    # SUMMARY
    # ------------------------------------------------------------

    Write-Host "`n=== AUDIT SUMMARY ==="
    Write-Host "Repository: $($Repository.WorkingTreeState)"
    Write-Host "Intent: $($Intent.State)"
    Write-Host "Intent coverage: $($Intelligence.IntentCoverageState)"
    Write-Host "Governance coverage: $GovernanceCoverageState"
    Write-Host "Expected evidence rows: $ExpectedRows"
    Write-Host "Actual evidence rows: $ActualRows"
    Write-Host "Preview: $PreviewPath"
    Write-Host "Real map modified by audit: $(-not $MapUnchanged)"

    if ($Failures.Count -gt 0) {
        Write-Host "`nAUDIT FAILED:" -ForegroundColor Red

        foreach ($Failure in $Failures) {
            Write-Host " - $Failure" -ForegroundColor Red
        }

        exit 1
    }

    Write-Host "`nAUDIT PASSED" -ForegroundColor Green
    exit 0
}
catch {
    Write-Host "`nAUDIT ERROR: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Location: $($_.InvocationInfo.PositionMessage)" -ForegroundColor DarkYellow
    exit 1
}
finally {
    if ($LocationPushed) {
        Pop-Location
    }
}