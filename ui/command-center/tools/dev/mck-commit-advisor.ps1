param(
    [string]$IntentFile = "tools/dev/mck-active-change.json"
)

Write-Host "============================"
Write-Host "MCK AUTO COMMIT ADVISOR v1.0"
Write-Host "============================"

Write-Host ""


if (-not (Test-Path $IntentFile)) {

    Write-Host "[FAIL] Intent missing"
    exit 1

}


$intent = Get-Content $IntentFile | ConvertFrom-Json


Write-Host "[PROJECT]"
Write-Host $intent.project

Write-Host ""

Write-Host "[TARGET]"
Write-Host $intent.file

Write-Host ""

Write-Host "[REASON]"
Write-Host $intent.reason


Write-Host ""

$extension = [System.IO.Path]::GetExtension($intent.file)


if ($intent.file -match "reflection") {

    $prefix = "feat(reflection)"

}
elseif ($intent.file -match "auto|tools") {

    $prefix = "feat(auto)"

}
else {

    $prefix = "feat"

}


$message =
"$prefix`: $($intent.reason)"


Write-Host "[SUGGESTED MESSAGE]"
Write-Host $message


Write-Host ""

$changed = @(git diff --name-only $intent.baseCommit HEAD)


Write-Host "[FILES]"
Write-Host $changed.Count


if ($changed.Count -le 1) {

    $risk="LOW"

}
elseif ($changed.Count -le 3) {

    $risk="MEDIUM"

}
else {

    $risk="HIGH"

}


Write-Host ""

Write-Host "[RISK]"
Write-Host $risk


if ($risk -eq "LOW") {

    $recommendation="READY_TO_COMMIT"

}
else {

    $recommendation="REVIEW_BEFORE_COMMIT"

}


$result = @{
    project=$intent.project
    suggestedMessage=$message
    files=$changed.Count
    risk=$risk
    recommendation=$recommendation
    generated=(Get-Date -Format "yyyy-MM-ddTHH:mm:ss")
}


$result |
ConvertTo-Json |
Out-File "tools/dev/mck-commit-advice.json" -Encoding utf8


Write-Host ""

Write-Host "[RECOMMENDATION]"
Write-Host $recommendation


Write-Host ""

Write-Host "MCK AUTO COMMIT ADVISOR COMPLETE"