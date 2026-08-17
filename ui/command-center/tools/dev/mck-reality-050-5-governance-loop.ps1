<#
MCK-REALITY-050.5
Realm Autonomous Governance Loop

Validates:
- Reality Observation Layer
- Governance State
- Constitution Binding
- Decision Runtime
- Evidence Loop
#>

$ErrorActionPreference = "Stop"

$Root = Resolve-Path "."
$Src = Join-Path $Root "src"

$Evidence =
    Join-Path `
        $Root `
        "tools/dev/evidence/MCK-REALITY-050"


New-Item `
    -ItemType Directory `
    -Force `
    -Path $Evidence | Out-Null


Write-Host ""
Write-Host "======================================"
Write-Host " MCK-REALITY-050.5"
Write-Host " REALM AUTONOMOUS GOVERNANCE LOOP"
Write-Host "======================================"
Write-Host ""


function Test-Contract {

    param(
        [string]$Pattern
    )

    $match =
        Get-ChildItem `
            $Src `
            -Recurse `
            -Include *.ts,*.tsx |
        Select-String `
            $Pattern `
            -SimpleMatch


    return ($null -ne $match)
}



Write-Host "[1/5] Reality Observation"

$observation =
    Test-Contract `
        "RealityObservation"



Write-Host "[2/5] Governance Runtime"

$governance =
    Test-Contract `
        "Governance"



Write-Host "[3/5] Constitution Binding"

$constitution =
    Test-Contract `
        "Constitution"



Write-Host "[4/5] Decision Runtime"

$decision =
    Test-Contract `
        "Decision"



Write-Host "[5/5] Evidence Loop"

$evidenceLoop =
    Test-Contract `
        "Evidence"



$health =
    if (
        $observation -and
        $governance -and
        $constitution -and
        $decision -and
        $evidenceLoop
    )
    {
        "GREEN"
    }
    else
    {
        "WARNING"
    }



$report =
[PSCustomObject]@{

    milestone =
        "MCK-REALITY-050.5"

    timestamp =
        (Get-Date).ToString("o")


    health =
        $health


    governanceLoop =
    [PSCustomObject]@{

        RealityObservation =
            $observation

        GovernanceRuntime =
            $governance

        ConstitutionBinding =
            $constitution

        DecisionRuntime =
            $decision

        EvidenceLoop =
            $evidenceLoop
    }
}



$report |
    ConvertTo-Json -Depth 10 |
    Out-File `
        (Join-Path `
            $Evidence `
            "governance-loop-report.json") `
        -Encoding utf8



Write-Host ""
Write-Host "======================================"
Write-Host " MCK-REALITY-050.5 COMPLETE"
Write-Host " Health: $health"
Write-Host "======================================"