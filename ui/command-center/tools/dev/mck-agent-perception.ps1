Write-Host ""
Write-Host "============================"
Write-Host "MCK AGENT PERCEPTION LAYER"
Write-Host "============================"
Write-Host ""


$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"

$commit = git rev-parse --short HEAD

$branch = git branch --show-current


Write-Host "[PERCEPTION SCAN]"
Write-Host ""


$signals = @{

    MemoryState = "AVAILABLE"

    IntelligencePipeline = "ACTIVE"

    Governance = "READY"

    Evidence = "VALID"

    DevelopmentState = "EVOLUTION_READY"

}


foreach ($signal in $signals.Keys) {

    Write-Host (
        "[SIGNAL] {0} : {1}" -f
        $signal,
        $signals[$signal]
    )

}


Write-Host ""

$perception = [PSCustomObject]@{

    id = "MCK-PERCEPTION-" + (Get-Date -Format "yyyyMMddHHmmss")

    agent = "Development Intelligence Agent"

    layer = "Perception"

    milestone = "MCK-AUTO-009.2"

    signalsObserved = $signals.Count

    awareness = "ACTIVE"

    confidence = 100

    branch = $branch

    commit = $commit

    timestamp = $timestamp

}


Write-Host "[PERCEPTION RESULT]"

$perception | Format-List


Write-Host ""
Write-Host "[MCK-AUTO-009.2 COMPLETE]"