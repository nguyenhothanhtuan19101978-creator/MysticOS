param(
    [Parameter(Mandatory=$true)]
    [string]$File,

    [Parameter(Mandatory=$true)]
    [string]$Reason,

    [string]$Operation="MODIFY"
)


Write-Host "============================"
Write-Host "MCK EDIT INTENT CAPTURE ENGINE v1.0"
Write-Host "============================"

Write-Host ""


$branch = git branch --show-current

$commit = git rev-parse HEAD

$timestamp = Get-Date -Format "yyyy-MM-ddTHH:mm:ss"


$intent = @{
    project = "MysticOS"

    operation = $Operation

    file = $File

    reason = $Reason

    branch = $branch

    baseCommit = $commit

    started = $timestamp

    status = "ACTIVE"
}


$output = "tools/dev/mck-active-change.json"


$intent | ConvertTo-Json -Depth 5 | Out-File $output -Encoding utf8


Write-Host "[INTENT CREATED]"

Write-Host ""

Write-Host "FILE:"
Write-Host $File

Write-Host ""

Write-Host "REASON:"
Write-Host $Reason

Write-Host ""

Write-Host "BASE COMMIT:"
Write-Host $commit.Substring(0,7)

Write-Host ""

Write-Host "STATUS:"
Write-Host "ACTIVE"


Write-Host ""

Write-Host "MCK EDIT INTENT CAPTURE COMPLETE"