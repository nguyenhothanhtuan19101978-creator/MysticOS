param(
    [Parameter(Position=0)]
    [ValidateSet(
        "session",
        "health",
        "validate",
        "hygiene",
        "guardian",
        "status",
        "checkpoint",
        "release",
        "recover",
        "report",
        "dashboard"
    )]
    [string]$Command = "health",

    [string]$Message = "",

    [string[]]$Files = @()
)


# ==========================================
# MCK ORCHESTRATOR v1.1
# MysticOS Development Control Plane
# ==========================================


$ScriptRoot = $PSScriptRoot


function Write-Header {

    Write-Host ""
    Write-Host "============================="
    Write-Host "MCK ORCHESTRATOR v1.1"
    Write-Host "============================="
    Write-Host ""

}


function Run-MckScript {

    param(
        [string]$ScriptName,
        [string[]]$Arguments = @()
    )


    $ScriptPath = Join-Path `
        $ScriptRoot `
        $ScriptName


    if (!(Test-Path $ScriptPath)) {

        Write-Host "[ERROR] Missing Script:"
        Write-Host $ScriptName

        exit 1
    }


    Write-Host ""
    Write-Host "[MCK] Running:"
    Write-Host $ScriptName
    Write-Host ""


    powershell `
        -ExecutionPolicy Bypass `
        -File $ScriptPath `
        @Arguments


    if ($LASTEXITCODE -ne 0) {

        Write-Host ""
        Write-Host "[ERROR]"
        Write-Host "$ScriptName Failed"

        exit 1
    }


    Write-Host ""
    Write-Host "[PASS]"
    Write-Host $ScriptName

}



Write-Header



switch ($Command) {


    # ======================================
    # MCK-AUTO-007
    # ======================================

    "session" {

        Run-MckScript `
            "mck-session.ps1"

    }



    # ======================================
    # SYSTEM HEALTH
    # MCK-AUTO-006
    # MCK-AUTO-003
    # MCK-AUTO-010
    # MCK-AUTO-011
    # ======================================

    "health" {


        Run-MckScript `
            "mck-status.ps1"


        Run-MckScript `
            "mck-validate.ps1"


        Run-MckScript `
            "mck-hygiene.ps1"


        Run-MckScript `
            "mck-guardian.ps1"


    }



    # ======================================
    # Validation
    # ======================================

    "validate" {

        Run-MckScript `
            "mck-validate.ps1"

    }



    # ======================================
    # Hygiene
    # ======================================

    "hygiene" {

        Run-MckScript `
            "mck-hygiene.ps1"

    }



    # ======================================
    # Guardian
    # ======================================

    "guardian" {

        Run-MckScript `
            "mck-guardian.ps1"

    }



    # ======================================
    # Status
    # ======================================

    "status" {

        Run-MckScript `
            "mck-status.ps1"

    }



    # ======================================
    # Checkpoint
    # ======================================

    "checkpoint" {

        Run-MckScript `
            "mck-checkpoint.ps1"

    }



    # ======================================
    # Recovery
    # ======================================

    "recover" {

        Run-MckScript `
            "mck-recovery.ps1"

    }



    # ======================================
    # Reporter
    # MCK-AUTO-013
    # ======================================

    "report" {

        Run-MckScript `
            "mck-report.ps1"

    }



    # ======================================
    # Dashboard
    # MCK-AUTO-014
    # ======================================

    "dashboard" {

        Run-MckScript `
            "mck-dashboard.ps1"

    }



    # ======================================
    # Release
    # MCK-AUTO-004
    # ======================================

    "release" {


        if ([string]::IsNullOrWhiteSpace($Message)) {

            Write-Host "[ERROR] Release requires Message"

            exit 1
        }


        $ReleaseArgs = @(
            "-Message",
            $Message
        )


        Run-MckScript `
            "mck-release.ps1" `
            $ReleaseArgs

    }

}



Write-Host ""

Write-Host "============================="
Write-Host "MCK ORCHESTRATOR COMPLETE"
Write-Host "============================="