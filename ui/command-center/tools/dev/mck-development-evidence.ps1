param(
    [string]$Commit = "HEAD"
)

Write-Host "============================"
Write-Host "MCK DEVELOPMENT EVIDENCE RECORDER v1.0"
Write-Host "============================"

Write-Host ""

$hash = git rev-parse $Commit

if (-not $hash) {

    Write-Host "[FAIL] Cannot resolve commit"
    exit 1

}

$message = git log -1 --pretty=format:"%s" $Commit
$branch = git branch --show-current
$timestamp = Get-Date -Format "yyyy-MM-ddTHH:mm:ss"

Write-Host "[COMMIT]"
Write-Host $hash

Write-Host ""

Write-Host "[MESSAGE]"
Write-Host $message

Write-Host ""

Write-Host "[BRANCH]"
Write-Host $branch

Write-Host ""

$files = git diff-tree --no-commit-id --name-only -r $Commit

$domain = "unknown"

foreach ($file in $files) {

    if ($file -like "src/core/runtime/*") {

        $domain = "runtime"

    }
    elseif ($file -like "src/core/agent/*") {

        $domain = "agent"

    }
    elseif ($file -like "src/core/development/*") {

        $domain = "development"

    }
    elseif ($file -like "tools/*") {

        $domain = "automation"

    }

}


$evidence = @{
    commit = $hash
    message = $message
    branch = $branch
    timestamp = $timestamp
    domain = $domain
}


$json = $evidence | ConvertTo-Json


$output = "tools/dev/development-evidence.json"


$json | Out-File $output -Encoding utf8


Write-Host ""
Write-Host "[EVIDENCE]"
Write-Host $output

Write-Host ""

Write-Host "[PASS] Development Evidence Recorded"

Write-Host ""
Write-Host "MCK DEVELOPMENT EVIDENCE COMPLETE"