param(
    [string]$RecordFile = "tools/dev/mck-development-record.json",
    [string]$EvolutionFile = "tools/dev/mck-evolution-analysis.json"
)


Write-Host "============================"
Write-Host "MCK DEVELOPMENT MEMORY INDEXER v1.0"
Write-Host "============================"

Write-Host ""


if (-not (Test-Path $RecordFile)) {

    Write-Host "[FAIL] Development record missing"
    exit 1

}


$record = Get-Content $RecordFile | ConvertFrom-Json


$evolution = $null

if (Test-Path $EvolutionFile) {

    $evolution =
    Get-Content $EvolutionFile | ConvertFrom-Json

}


$domain = "unknown"


if ($record.commit.message -match "auto") {

    $domain = "automation"

}
elseif ($record.commit.message -match "reflection") {

    $domain = "reflection"

}
elseif ($record.commit.message -match "agent") {

    $domain = "agent"

}


$memory = @{
    
    project = $record.project

    branch = $record.branch

    generated =
        Get-Date -Format "yyyy-MM-ddTHH:mm:ss"


    current = @{

        milestone =
            $record.milestone

        status =
            $record.status

        commit =
            $record.commit.hash.Substring(0,7)

        message =
            $record.commit.message

    }


    domain =
        $domain


    evolution = @{

        classification =
            if ($evolution) {
                $evolution.classification
            }
            else {
                "UNKNOWN"
            }

        confidence =
            if ($evolution) {
                $evolution.confidence
            }
            else {
                0
            }

    }


    pattern = @{

        type =
        "AUTONOMOUS_DEVELOPMENT_EXPANSION"

        source =
        "MCK-AUTO-020"

    }


}


$memory |
ConvertTo-Json -Depth 8 |
Out-File "tools/dev/mck-development-memory.json" -Encoding utf8


Write-Host "[MEMORY INDEX CREATED]"

Write-Host ""

Write-Host "[DOMAIN]"
Write-Host $domain

Write-Host ""

Write-Host "[MILESTONE]"
Write-Host $record.milestone

Write-Host ""

Write-Host "[PATTERN]"
Write-Host "AUTONOMOUS_DEVELOPMENT_EXPANSION"

Write-Host ""

Write-Host "MCK DEVELOPMENT MEMORY INDEXER COMPLETE"