param(
    [string]$IntentFile = "tools/dev/mck-active-change.json"
)

Write-Host "============================"
Write-Host "MCK AUTONOMOUS VALIDATION GATE v1.0"
Write-Host "============================"

Write-Host ""


if (-not (Test-Path $IntentFile)) {

    Write-Host "[FAIL] Missing intent"
    exit 1

}


$intent = Get-Content $IntentFile | ConvertFrom-Json


$changed = @(git diff --name-only $intent.baseCommit HEAD)


Write-Host "[PROJECT]"
Write-Host $intent.project

Write-Host ""

Write-Host "[INTENT]"
Write-Host $intent.reason


Write-Host ""

Write-Host "[FILES CHANGED]"
Write-Host $changed.Count


if ($changed.Count -le 1) {

    $risk = "LOW"

}
elseif ($changed.Count -le 3) {

    $risk = "MEDIUM"

}
else {

    $risk = "HIGH"

}


Write-Host ""

Write-Host "[RISK]"
Write-Host $risk


$targetMatch = $false


foreach ($file in $changed) {

    if ($file -eq $intent.file) {

        $targetMatch = $true

    }

}


Write-Host ""

if ($targetMatch) {

    $alignment = "MATCH"

}
else {

    $alignment = "MISMATCH"

}


Write-Host "[ALIGNMENT]"
Write-Host $alignment


Write-Host ""


if (
    $targetMatch -and
    $risk -eq "LOW"
) {

    $decision = "ALLOW_COMMIT"
    $status = "APPROVED"

}
else {

    $decision = "REVIEW_REQUIRED"
    $status = "WARNING"

}


$result = @{
    project = $intent.project
    status = $status
    alignment = $alignment
    risk = $risk
    decision = $decision
    timestamp = Get-Date -Format "yyyy-MM-ddTHH:mm:ss"
}


$result |
ConvertTo-Json |
Out-File "tools/dev/mck-validation-result.json" -Encoding utf8


Write-Host "[DECISION]"
Write-Host $decision


Write-Host ""

Write-Host "MCK AUTONOMOUS VALIDATION GATE COMPLETE"