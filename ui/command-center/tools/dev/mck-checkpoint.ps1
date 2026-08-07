param(
    [string]$Next = "Continue next MCK"
)

Write-Host ""
Write-Host "================================="
Write-Host "MCK CHECKPOINT v1.0"
Write-Host "================================="

Write-Host ""

$branch = git branch --show-current

$head = git log -1 --oneline

$status = git status --porcelain

if ($status) {
    $tree = "MODIFIED"
}
else {
    $tree = "CLEAN"
}

$commit = git log -1 --pretty=format:"%s"

$time = Get-Date -Format "yyyy-MM-dd HH:mm:ss"

Write-Host "Project:"
Write-Host "MysticOS"

Write-Host ""
Write-Host "Branch:"
Write-Host $branch

Write-Host ""
Write-Host "HEAD:"
Write-Host $head

Write-Host ""
Write-Host "Working Tree:"
Write-Host $tree

Write-Host ""
Write-Host "Last Commit:"
Write-Host $commit

Write-Host ""
Write-Host "Timestamp:"
Write-Host $time

Write-Host ""
Write-Host "Next:"
Write-Host $Next

Write-Host ""
Write-Host "================================="
Write-Host "CHECKPOINT COMPLETE"
Write-Host "================================="