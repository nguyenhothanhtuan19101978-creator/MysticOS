param(
    [string]$IntentFile = "tools/dev/mck-active-change.json"
)

Write-Host "============================"
Write-Host "MCK INTENT ALIGNMENT ANALYZER v1.0"
Write-Host "============================"

Write-Host ""


if (-not (Test-Path $IntentFile)) {

    Write-Host "[FAIL] Intent file missing"
    exit 1

}


$intent = Get-Content $IntentFile | ConvertFrom-Json


Write-Host "[INTENT TARGET]"
Write-Host $intent.file

Write-Host ""

Write-Host "[REASON]"
Write-Host $intent.reason

Write-Host ""

Write-Host "[ANALYSIS]"


$changed = git diff --name-only $intent.baseCommit HEAD


$match = $false


foreach ($file in $changed) {

    if ($file -eq $intent.file) {

        $match = $true

    }

}


Write-Host ""

if ($match) {

    Write-Host "TARGET:"
    Write-Host "MATCH"

}
else {

    Write-Host "TARGET:"
    Write-Host "NOT DETECTED"

}


Write-Host ""

$scope = @($changed).Count


Write-Host "FILES CHANGED:"
Write-Host $scope


Write-Host ""


if ($scope -le 1) {

    $deviation = "LOW"

}
elseif ($scope -le 3) {

    $deviation = "MEDIUM"

}
else {

    $deviation = "HIGH"

}


Write-Host "DEVIATION:"
Write-Host $deviation


Write-Host ""


if ($match -and $deviation -eq "LOW") {

    $recommendation = "CHANGE ALIGNED"

}
elseif ($match) {

    $recommendation = "REVIEW SCOPE EXPANSION"

}
else {

    $recommendation = "CHECK INTENT"

}


Write-Host "RECOMMENDATION:"
Write-Host $recommendation


Write-Host ""

Write-Host "MCK INTENT ALIGNMENT COMPLETE"