param(
    [string]$MemoryFile =
    "tools/dev/mck-development-memory.json"
)


Write-Host "============================"
Write-Host "MCK MEMORY SELF UPDATE ENGINE v1.0"
Write-Host "============================"


if (-not (Test-Path $MemoryFile)) {

    Write-Host "[FAIL] Memory file missing"
    exit 1

}


$commit =
git rev-parse HEAD


$message =
git log -1 --pretty=%s


$branch =
git branch --show-current


$timestamp =
Get-Date -Format "yyyy-MM-ddTHH:mm:ss"


$memory =
Get-Content $MemoryFile |
ConvertFrom-Json


Write-Host ""

Write-Host "[CURRENT COMMIT]"
Write-Host $commit


Write-Host ""

Write-Host "[MESSAGE]"
Write-Host $message


$milestone =
$memory.current.milestone


if ($message -match "MCK-AUTO-(\d+)") {

    $number =
    $Matches[1]

    $milestone =
    "MCK-AUTO-$number"

}


$memory.current.message =
$message


$memory.current.commit =
$commit.Substring(0,7)


$memory.current.milestone =
$milestone


$memory.generated =
$timestamp


$memory.branch =
$branch


$memory.current.status =
"COMPLETE"


$memory |
ConvertTo-Json -Depth 10 |
Out-File $MemoryFile -Encoding utf8


$result = @{

    updated =
    $true

    commit =
    $commit

    message =
    $message

    milestone =
    $milestone

    timestamp =
    $timestamp

}


$result |
ConvertTo-Json -Depth 5 |
Out-File `
"tools/dev/mck-memory-update-result.json" `
-Encoding utf8


Write-Host ""

Write-Host "[UPDATED]"
Write-Host $milestone


Write-Host ""

Write-Host "MCK MEMORY SELF UPDATE COMPLETE"