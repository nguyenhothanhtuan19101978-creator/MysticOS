$root = Get-Location

$output = ".\tools\dev\mck-template-classification.json"

Write-Host ""
Write-Host "[MCK-AUTO-012.2] Template Classification Engine START"
Write-Host ""

$targets = Get-ChildItem `
    ".\src\core" `
    -Recurse `
    -Include *.ts,*.tsx

$results = @()

foreach ($file in $targets) {

    $content = Get-Content $file.FullName -Raw

    $classification = "UNKNOWN"
    $action = "HUMAN_APPROVAL"
    $confidence = 0.5


    if ($content.Length -eq 0) {

        if ($file.FullName -match "\\world\\") {

            $classification = "ARCHITECTURAL_PLACEHOLDER"
            $action = "PRESERVE"
            $confidence = 0.92

        }
        elseif ($file.FullName -match "\\bridge\\") {

            $classification = "CONTRACT_TEMPLATE"
            $action = "REVIEW"
            $confidence = 0.85

        }
        else {

            $classification = "EMPTY_TEMPLATE"
            $action = "REVIEW"
            $confidence = 0.7
        }

    }
    elseif ($content -match "export") {

        $classification = "ACTIVE_MODULE"
        $action = "PROTECT"
        $confidence = 0.9

    }


    $results += @{
        file = $file.FullName
        classification = $classification
        confidence = $confidence
        recommendedAction = $action
    }
}


$evidence = @{
    timestamp = Get-Date
    engine = "MCK-AUTO-012.2"
    scanned = $targets.Count
    results = $results
}


$evidence | ConvertTo-Json -Depth 5 |
    Set-Content $output


Write-Host ""
Write-Host "[EVIDENCE] Generated"
Write-Host "[MCK-AUTO-012.2] COMPLETE"