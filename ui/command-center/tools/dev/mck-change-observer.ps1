param(
    [string]$IntentFile = "tools/dev/mck-active-change.json"
)

Write-Host "============================"
Write-Host "MCK CHANGE OBSERVER ENGINE v1.0"
Write-Host "============================"

Write-Host ""


if (-not (Test-Path $IntentFile)) {

    Write-Host "[FAIL] Intent file missing"
    exit 1

}


$intent = Get-Content $IntentFile | ConvertFrom-Json


Write-Host "[INTENT]"
Write-Host $intent.operation

Write-Host ""

Write-Host "[TARGET FILE]"
Write-Host $intent.file

Write-Host ""

Write-Host "[REASON]"
Write-Host $intent.reason


Write-Host ""

Write-Host "[BASE COMMIT]"
Write-Host $intent.baseCommit.Substring(0,7)


Write-Host ""

Write-Host "[CHANGE DETECTION]"


$diff = git diff --name-only $intent.baseCommit HEAD


if (-not $diff) {

    Write-Host "No committed changes detected"

}
else {

    Write-Host "Changed files:"

    foreach ($file in $diff) {

        Write-Host "- $file"

    }

}


Write-Host ""

$count = @($diff).Count


Write-Host "[SCOPE]"

Write-Host "Files changed:"
Write-Host $count


Write-Host ""

if ($count -le 1) {

    $risk = "LOW"

}
elseif ($count -le 5) {

    $risk = "MEDIUM"

}
else {

    $risk = "HIGH"

}


Write-Host "[RISK]"
Write-Host $risk


Write-Host ""

Write-Host "MCK CHANGE OBSERVER COMPLETE"