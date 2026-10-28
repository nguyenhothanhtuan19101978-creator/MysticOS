param()

Write-Host ""
Write-Host "============================"
Write-Host "MCK INTELLIGENCE MONITOR v1.0"
Write-Host "============================"
Write-Host ""

$ErrorActionPreference = "Stop"

function Get-Status {

    Write-Host ""
    Write-Host "[COLLECT] Repository State"

    $branch = git branch --show-current
    $commit = git log -1 --oneline
    $status = git status --porcelain

    Write-Host ""
    Write-Host "[DATA]"
    Write-Host "Branch : $branch"
    Write-Host "Commit : $commit"

    if ($status) {
        Write-Host "Workspace : CHANGES"
    }
    else {
        Write-Host "Workspace : CLEAN"
    }

    return @{
        Branch = $branch
        Commit = $commit
        Clean = (-not $status)
    }
}


function Analyze-State($state) {

    Write-Host ""
    Write-Host "[ANALYZE] Development Pattern"

    if ($state.Clean) {
        Write-Host "[PASS] Workspace Stability"
    }
    else {
        Write-Host "[INFO] Pending Development Changes"
    }

    if ($state.Branch -eq "mui-002-unified-core") {
        Write-Host "[PASS] Protected Development Branch"
    }
    else {
        Write-Host "[WARNING] Unexpected Branch"
    }
}


function Generate-Report($state) {

    Write-Host ""
    Write-Host "[REPORT]"
    Write-Host "============================"

    Write-Host "Automation Health : READY"
    Write-Host "Branch            : $($state.Branch)"
    Write-Host "Commit            : $($state.Commit)"
    Write-Host "Timestamp         : $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"

    Write-Host "============================"
}


$state = Get-Status

Analyze-State $state

Generate-Report $state


Write-Host ""
Write-Host "============================"
Write-Host "MCK INTELLIGENCE MONITOR COMPLETE"
Write-Host "============================"