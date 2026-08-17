<#
MCK-REALITY-050.1
Mystic Realm Autonomous Bootstrap Engine

Purpose:
- Validate Mystic Realm runtime boundary
- Detect duplicate Reality Renderer
- Produce bootstrap evidence
#>

$ErrorActionPreference = "Stop"

$Root = Resolve-Path "."
$Src = Join-Path $Root "src"
$EvidenceRoot = Join-Path $Root "tools/dev/evidence/MCK-REALITY-050"

New-Item `
    -ItemType Directory `
    -Force `
    -Path $EvidenceRoot | Out-Null


Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-REALITY-050.1 REALM BOOTSTRAP"
Write-Host "=============================================="
Write-Host ""


#
# 1. Reality Renderer Boundary Scan
#

Write-Host "[1/4] Checking Reality Renderer Boundary..."

$rendererMatches =
    Get-ChildItem `
        $Src `
        -Recurse `
        -Include *.tsx,*.ts |
    Select-String `
        "MysticReality3DRenderer"


$rendererCount = $rendererMatches.Count


$boundaryStatus =
    if ($rendererCount -le 1) {
        "GREEN"
    }
    else {
        "WARNING"
    }


#
# 2. Canvas Detection
#

Write-Host "[2/4] Checking Canvas duplication..."

$canvasMatches =
    Get-ChildItem `
        $Src `
        -Recurse `
        -Include *.tsx,*.ts |
    Select-String `
        "<Canvas"


$canvasCount = $canvasMatches.Count


$canvasStatus =
    if ($canvasCount -le 1) {
        "GREEN"
    }
    else {
        "WARNING"
    }


#
# 3. Realm Components
#

Write-Host "[3/4] Checking Realm Composition..."

$realmComponents = @(
    "MysticOSWorldComposition.tsx",
    "MysticLivingReality3DScene.tsx",
    "MysticTempleLivingScene.tsx",
    "TempleShell.tsx"
)


$realmReport = foreach ($component in $realmComponents) {

    $found =
        Get-ChildItem `
            $Src `
            -Recurse `
            -Filter $component |
        Select-Object -First 1


    [PSCustomObject]@{
        Component = $component
        Exists = ($null -ne $found)
        Path =
            if ($found) {
                $found.FullName.Replace($Root,"")
            }
            else {
                ""
            }
    }
}


#
# 4. Evidence
#

Write-Host "[4/4] Writing Evidence..."

$report = [PSCustomObject]@{

    milestone = "MCK-REALITY-050.1"

    timestamp = (Get-Date).ToString("o")

    health =
        if (
            $boundaryStatus -eq "GREEN" -and
            $canvasStatus -eq "GREEN"
        )
        {
            "GREEN"
        }
        else
        {
            "WARNING"
        }


    realityRendererCount = $rendererCount

    canvasCount = $canvasCount

    boundaryStatus = $boundaryStatus

    canvasStatus = $canvasStatus

    realmComponents = $realmReport
}


$report |
    ConvertTo-Json -Depth 10 |
    Out-File `
        (Join-Path $EvidenceRoot "realm-bootstrap-report.json") `
        -Encoding utf8



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-REALITY-050.1 COMPLETE"
Write-Host " Health: $($report.health)"
Write-Host " Renderer: $rendererCount"
Write-Host " Canvas: $canvasCount"
Write-Host "=============================================="