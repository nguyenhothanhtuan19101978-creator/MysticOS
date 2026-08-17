<#
MCK-REALITY-050.3
Realm Intelligence Context Binding

Validates:
- Runtime Brain Provider
- Intelligence Brain Provider
- Constitution Brain Provider
- Spatial Data Provider
- Reality Context Binding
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
Write-Host " MCK-REALITY-050.3"
Write-Host " REALM INTELLIGENCE CONTEXT BINDING"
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



Write-Host "[1/5] Runtime Brain Provider"

$runtimeBrain =
    Test-Contract `
        "MysticRuntimeBrainProvider"



Write-Host "[2/5] Intelligence Brain Provider"

$intelligenceBrain =
    Test-Contract `
        "MysticIntelligenceBrainProvider"



Write-Host "[3/5] Constitution Brain Provider"

$constitutionBrain =
    Test-Contract `
        "MysticConstitutionBrainProvider"



Write-Host "[4/5] Spatial Data Provider"

$spatialData =
    Test-Contract `
        "MysticSpatialDataProvider"



Write-Host "[5/5] Reality Context Binding"

$contextBinding =
    Test-Contract `
        "RealityContext"



$health =
    if (
        $runtimeBrain -and
        $intelligenceBrain -and
        $constitutionBrain -and
        $spatialData -and
        $contextBinding
    )
    {
        "GREEN"
    }
    else
    {
        "WARNING"
    }



$report = [PSCustomObject]@{

    milestone =
        "MCK-REALITY-050.3"

    timestamp =
        (Get-Date).ToString("o")

    health =
        $health


    intelligenceContext =
    [PSCustomObject]@{

        RuntimeBrain =
            $runtimeBrain

        IntelligenceBrain =
            $intelligenceBrain

        ConstitutionBrain =
            $constitutionBrain

        SpatialData =
            $spatialData

        RealityContext =
            $contextBinding
    }
}



$report |
    ConvertTo-Json -Depth 10 |
    Out-File `
        (Join-Path `
            $Evidence `
            "intelligence-context-report.json") `
        -Encoding utf8



Write-Host ""
Write-Host "======================================"
Write-Host " MCK-REALITY-050.3 COMPLETE"
Write-Host " Health: $health"
Write-Host "======================================"