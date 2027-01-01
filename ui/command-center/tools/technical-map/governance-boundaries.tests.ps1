$ErrorActionPreference = "Stop"
. (Join-Path $PSScriptRoot "governance-boundaries.ps1")

$Failures = [System.Collections.Generic.List[string]]::new()
function Assert-TechnicalMapTest {
    param([string]$Name, [bool]$Condition)
    if ($Condition) {
        Write-Host "[PASS] $Name"
    }
    else {
        Write-Host "[FAIL] $Name"
        $Failures.Add($Name)
    }
}

$Catalog = @(Get-TechnicalMapGovernanceBoundaryCatalog)
$CatalogIds = @($Catalog | ForEach-Object { $_.ID } | Sort-Object -Unique)
Assert-TechnicalMapTest "Seven stable RB IDs" ($Catalog.Count -eq 7 -and $CatalogIds.Count -eq 7)

$Unknown = Get-TechnicalMapGovernanceEvidenceState -RepoRoot $env:TEMP -CurrentCommit "" -Record $null -CandidatePaths @("missing-evidence.file")
Assert-TechnicalMapTest "Missing evidence remains UNKNOWN" ($Unknown.State -eq "UNKNOWN")

$Root = Join-Path ([System.IO.Path]::GetTempPath()) ("MysticOS-Governance-Test-" + [guid]::NewGuid().ToString("N"))
$null = New-Item -ItemType Directory -Path $Root
try {
    $Files = @(
        "src/authority.cs",
        "tests/authority.positive.test.ps1",
        "tests/authority.negative.test.ps1",
        "evidence/runtime.log",
        "evidence/approval.txt"
    )
    foreach ($File in $Files) {
        $FullPath = Join-Path $Root $File
        $null = New-Item -ItemType Directory -Path (Split-Path -Parent $FullPath) -Force
        [System.IO.File]::WriteAllText($FullPath, "governance evidence")
    }

    git -C $Root init -q
    git -C $Root config user.name "MysticOS Test"
    git -C $Root config user.email "mysticos-test@example.invalid"
    git -C $Root add .
    git -C $Root commit -m "baseline evidence" -q
    $Baseline = (git -C $Root rev-parse HEAD).Trim()

    $Candidate = Get-TechnicalMapGovernanceEvidenceState -RepoRoot $Root -CurrentCommit $Baseline -Record $null -CandidatePaths @("src/authority.cs")
    Assert-TechnicalMapTest "Candidate source is FOUND, not VERIFIED" ($Candidate.State -eq "FOUND")

    $Record = [pscustomobject]@{
        TraceabilityConfirmed = $true
        VerificationPassed = $false
        BaselineCommit = $Baseline
        Scope = "authority command authorization"
        SourcePaths = @("src/authority.cs")
        PositiveTestPaths = @("tests/authority.positive.test.ps1")
        NegativeTestPaths = @("tests/authority.negative.test.ps1")
        RuntimeEvidencePaths = @()
        EvidenceByKind = [pscustomobject]@{ approval = @("evidence/approval.txt") }
    }
    $Traceable = Get-TechnicalMapGovernanceEvidenceState -RepoRoot $Root -CurrentCommit $Baseline -Record $Record -CandidatePaths @("src/authority.cs") -RequiredEvidenceKinds @("approval")
    Assert-TechnicalMapTest "Current source and positive/negative tests are TRACEABLE" ($Traceable.State -eq "TRACEABLE")

    $Record.VerificationPassed = $true
    $Record.RuntimeEvidencePaths = @("evidence/runtime.log")
    $Verified = Get-TechnicalMapGovernanceEvidenceState -RepoRoot $Root -CurrentCommit $Baseline -Record $Record -CandidatePaths @("src/authority.cs") -RequiredEvidenceKinds @("approval")
    Assert-TechnicalMapTest "Runtime evidence plus scoped verification is VERIFIED" ($Verified.State -eq "VERIFIED")

    [System.IO.File]::AppendAllText((Join-Path $Root "src/authority.cs"), "changed")
    $Stale = Get-TechnicalMapGovernanceEvidenceState -RepoRoot $Root -CurrentCommit $Baseline -Record $Record -CandidatePaths @("src/authority.cs")
    Assert-TechnicalMapTest "Modified evidence path cannot remain TRACEABLE" ($Stale.State -eq "FOUND")

    $Coverage = Get-TechnicalMapGovernanceCoverageState -Evidence @(
        [pscustomobject]@{ Coverage = "REVIEW_REQUIRED" }
        [pscustomobject]@{ Coverage = "COVERED" }
    )
    Assert-TechnicalMapTest "Governance coverage remains REVIEW_REQUIRED until all verified" ($Coverage -eq "REVIEW_REQUIRED")
}
finally {
    Remove-Item -LiteralPath $Root -Recurse -Force -ErrorAction SilentlyContinue
}

if ($Failures.Count -gt 0) {
    throw ("Governance boundary tests failed: " + ($Failures -join ", "))
}
Write-Host "GOVERNANCE_BOUNDARY_TESTS=PASS"
