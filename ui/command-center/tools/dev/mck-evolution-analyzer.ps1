param(
    [string]$RecordFile = "tools/dev/mck-development-record.json"
)


Write-Host "============================"
Write-Host "MCK DEVELOPMENT EVOLUTION ANALYZER v1.0"
Write-Host "============================"

Write-Host ""


if (-not (Test-Path $RecordFile)) {

    Write-Host "[FAIL] Development record missing"
    exit 1

}


$record = Get-Content $RecordFile | ConvertFrom-Json


Write-Host "[INTENT]"
Write-Host $record.intent.reason

Write-Host ""

Write-Host "[COMMIT]"
Write-Host $record.commit.message


Write-Host ""

$intentText =
(
    $record.intent.reason +
    " " +
    $record.intent.file
).ToLower()


$commitText =
$record.commit.message.ToLower()


$classification = ""
$relationship = ""
$confidence = 0


#
# Domain relationship detection
#

if (
    ($intentText -match "reflection") -and
    ($commitText -match "reflection")
) {

    $relationship = "SAME_DOMAIN"
    $classification = "EXPECTED_EVOLUTION"
    $confidence = 0.85

}

elseif (
    ($intentText -match "auto") -and
    ($commitText -match "auto")
) {

    $relationship = "SAME_DOMAIN"
    $classification = "EXPECTED_EVOLUTION"
    $confidence = 0.80

}

else {

    $relationship = "DIFFERENT_DOMAIN"
    $classification = "SCOPE_DRIFT"
    $confidence = 0.40

}


Write-Host ""

Write-Host "[RELATIONSHIP]"
Write-Host $relationship


Write-Host ""

Write-Host "[CLASSIFICATION]"
Write-Host $classification


Write-Host ""

Write-Host "[CONFIDENCE]"
Write-Host $confidence


if ($classification -eq "EXPECTED_EVOLUTION") {

    $recommendation = "CONTINUE"

}
else {

    $recommendation = "REVIEW"

}


$result = @{
    milestone = "MCK-AUTO-020.7"

    relationship = $relationship

    classification = $classification

    confidence = $confidence

    recommendation = $recommendation

    timestamp = Get-Date -Format "yyyy-MM-ddTHH:mm:ss"
}


$result |
ConvertTo-Json |
Out-File "tools/dev/mck-evolution-analysis.json" -Encoding utf8


Write-Host ""

Write-Host "[RECOMMENDATION]"
Write-Host $recommendation


Write-Host ""

Write-Host "MCK DEVELOPMENT EVOLUTION ANALYZER COMPLETE"