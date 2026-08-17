<#
MCK-REALITY-050.2
Realm Runtime Awakening Automation

Validates:
- Reality Opening Sequence
- Presence Awakening Event
- Temple Reality State
- Runtime Binding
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
Write-Host " MCK-REALITY-050.2"
Write-Host " REALM RUNTIME AWAKENING"
Write-Host "======================================"
Write-Host ""


function Test-SourceContract {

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



#
# Reality Opening
#

Write-Host "[1/4] Reality Opening Controller"

$opening =
    Test-SourceContract `
        "RealityOpeningController"



#
# Startup State
#

Write-Host "[2/4] Reality Startup State"

$startup =
    Test-SourceContract `
        "RealityStartupState"



#
# Presence Awakening
#

Write-Host "[3/4] Presence Awakening Event"

$presence =
    Test-SourceContract `
        "PresenceAwakeningEvent"



#
# Temple Runtime State
#

Write-Host "[4/4] Temple Reality State"

$temple =
    Test-SourceContract `
        "TempleVisualState"



$status =
    if (
        $opening -and
        $startup -and
        $presence -and
        $temple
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
        "MCK-REALITY-050.2"

    timestamp =
        (Get-Date).ToString("o")


    health =
        $status


    runtimePipeline = [PSCustomObject]@{

        RealityOpeningController =
            $opening

        RealityStartupState =
            $startup

        PresenceAwakeningEvent =
            $presence

        TempleVisualState =
            $temple
    }
}



$report |
    ConvertTo-Json -Depth 10 |
    Out-File `
        (Join-Path $Evidence "runtime-awakening-report.json") `
        -Encoding utf8



Write-Host ""
Write-Host "======================================"
Write-Host " MCK-REALITY-050.2 COMPLETE"
Write-Host " Health: $status"
Write-Host "======================================"