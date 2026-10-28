param(
    [string]$Commit = "HEAD"
)

Write-Host "============================"
Write-Host "MCK CHANGE RISK SCORING ENGINE v1.0"
Write-Host "============================"

Write-Host ""

Write-Host "[ANALYZING]"
Write-Host "Commit: $Commit"

Write-Host ""

$files = git diff-tree --no-commit-id --name-only -r $Commit

if (-not $files) {

    Write-Host "[FAIL] No changed files detected"
    exit 1

}

$count = ($files | Measure-Object).Count

Write-Host "[FILES CHANGED]"
Write-Host $count

Write-Host ""

$riskScore = 0
$reasons = @()

foreach ($file in $files) {

    Write-Host $file


    if ($file -like "*src/core/kernel/*") {

        $riskScore += 40
        $reasons += "Kernel layer changed"

    }

    elseif ($file -like "*src/core/runtime/*") {

        $riskScore += 30
        $reasons += "Runtime layer changed"

    }

    elseif ($file -like "*src/core/agent/*") {

        $riskScore += 20
        $reasons += "Agent layer changed"

    }

    elseif ($file -like "*tools/*") {

        $riskScore += 10
        $reasons += "Development tooling changed"

    }

}


if ($count -gt 10) {

    $riskScore += 20
    $reasons += "Large change set"

}


Write-Host ""

Write-Host "[RISK SCORE]"
Write-Host $riskScore


Write-Host ""

if ($riskScore -ge 70) {

    $level = "CRITICAL"

}
elseif ($riskScore -ge 40) {

    $level = "HIGH"

}
elseif ($riskScore -ge 20) {

    $level = "MEDIUM"

}
else {

    $level = "LOW"

}


Write-Host "[RISK LEVEL]"
Write-Host $level


Write-Host ""

Write-Host "[REASONS]"

foreach ($reason in $reasons) {

    Write-Host "- $reason"

}


Write-Host ""

Write-Host "MCK CHANGE RISK ANALYSIS COMPLETE"