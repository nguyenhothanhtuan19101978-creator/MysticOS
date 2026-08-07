param(
    [string]$IntentFile = "tools/dev/mck-active-change.json",
    [string]$ValidationFile = "tools/dev/mck-validation-result.json",
    [string]$AdviceFile = "tools/dev/mck-commit-advice.json"
)


Write-Host "============================"
Write-Host "MCK DEVELOPMENT EVIDENCE SYNTHESIZER v1.0"
Write-Host "============================"

Write-Host ""


if (-not (Test-Path $IntentFile)) {
    Write-Host "[FAIL] Missing intent evidence"
    exit 1
}


$intent = Get-Content $IntentFile | ConvertFrom-Json


$validation = $null

if (Test-Path $ValidationFile) {
    $validation = Get-Content $ValidationFile | ConvertFrom-Json
}


$advice = $null

if (Test-Path $AdviceFile) {
    $advice = Get-Content $AdviceFile | ConvertFrom-Json
}


$commit = git rev-parse HEAD


$message = git log -1 --pretty=%s


$record = @{
    project = $intent.project

    branch = git branch --show-current

    milestone = "MCK-AUTO-020.6"

    intent = @{
        operation = $intent.operation
        file = $intent.file
        reason = $intent.reason
        started = $intent.started
    }

    validation = @{
        status = if ($validation) {
            $validation.status
        }
        else {
            "UNKNOWN"
        }

        risk = if ($validation) {
            $validation.risk
        }
        else {
            "UNKNOWN"
        }

        decision = if ($validation) {
            $validation.decision
        }
        else {
            "UNKNOWN"
        }
    }

    commit = @{
        hash = $commit
        message = $message
    }

    advisor = @{
        recommendation = if ($advice) {
            $advice.recommendation
        }
        else {
            "UNKNOWN"
        }
    }

    status = "COMPLETE"

    timestamp = Get-Date -Format "yyyy-MM-ddTHH:mm:ss"
}


$record |
ConvertTo-Json -Depth 8 |
Out-File "tools/dev/mck-development-record.json" -Encoding utf8


Write-Host "[EVIDENCE CREATED]"

Write-Host ""

Write-Host "COMMIT:"
Write-Host $commit.Substring(0,7)

Write-Host ""

Write-Host "STATUS:"
Write-Host "COMPLETE"

Write-Host ""

Write-Host "MCK DEVELOPMENT EVIDENCE SYNTHESIZER COMPLETE"