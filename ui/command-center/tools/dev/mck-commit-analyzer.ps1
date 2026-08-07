param(
    [int]$Count = 10
)

Write-Host "============================"
Write-Host "MCK COMMIT PATTERN ANALYZER v1.0"
Write-Host "============================"

Write-Host ""

Write-Host "[ANALYZING LAST COMMITS]"
Write-Host ""

$commits = git log -$Count --pretty=format:"%h|%s"

if (-not $commits) {

    Write-Host "[FAIL] No commits found"
    exit 1

}

$total = 0
$features = 0
$fixes = 0
$others = 0


foreach ($commit in $commits) {

    $parts = $commit.Split("|")

    $hash = $parts[0]
    $message = $parts[1]

    Write-Host "$hash $message"

    $total++

    if ($message -like "feat*") {

        $features++

    }
    elseif ($message -like "fix*") {

        $fixes++

    }
    else {

        $others++

    }
}


Write-Host ""

Write-Host "[SUMMARY]"

Write-Host "Total  : $total"
Write-Host "Feature: $features"
Write-Host "Fix    : $fixes"
Write-Host "Other  : $others"


Write-Host ""

Write-Host "MCK COMMIT PATTERN ANALYSIS COMPLETE"