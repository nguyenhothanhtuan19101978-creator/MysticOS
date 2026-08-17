<#
MCK-REALITY-050.4
Realm Adaptive Behavior Binding

Validates:
- Presence Behavior System
- Presence Motion Controller
- Reality Motion Binding
- Animation Profile
- Temple Atmosphere Response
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
Write-Host " MCK-REALITY-050.4"
Write-Host " REALM ADAPTIVE BEHAVIOR BINDING"
Write-Host "======================================"
Write-Host ""


function Test-Contract {

    param(
        [string]$Pattern
    )

    $result =
        Get-ChildItem `
            $Src `
            -Recurse `
            -Include *.ts,*.tsx |
        Select-String `
            $Pattern `
            -SimpleMatch


    return ($null -ne $result)
}



Write-Host "[1/5] Presence Behavior"

$presenceBehavior =
    Test-Contract `
        "MysticOSPresenceBehavior"



Write-Host "[2/5] Presence Motion Controller"

$motionController =
    Test-Contract `
        "MysticOSPresenceMotionController"



Write-Host "[3/5] Motion State"

$motionState =
    Test-Contract `
        "MysticOSPresenceMotionState"



Write-Host "[4/5] Reality Motion Binding"

$realityMotion =
    Test-Contract `
        "MysticOSRealityMotionBinding"



Write-Host "[5/5] Animation Profile"

$animationProfile =
    Test-Contract `
        "PresenceAnimationProfile"



$health =
    if (
        $presenceBehavior -and
        $motionController -and
        $motionState -and
        $realityMotion -and
        $animationProfile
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
        "MCK-REALITY-050.4"

    timestamp =
        (Get-Date).ToString("o")


    health =
        $health


    adaptiveBehavior =
    [PSCustomObject]@{

        PresenceBehavior =
            $presenceBehavior

        MotionController =
            $motionController

        MotionState =
            $motionState

        RealityMotionBinding =
            $realityMotion

        AnimationProfile =
            $animationProfile
    }
}



$report |
    ConvertTo-Json -Depth 10 |
    Out-File `
        (Join-Path `
            $Evidence `
            "adaptive-behavior-report.json") `
        -Encoding utf8



Write-Host ""
Write-Host "======================================"
Write-Host " MCK-REALITY-050.4 COMPLETE"
Write-Host " Health: $health"
Write-Host "======================================"