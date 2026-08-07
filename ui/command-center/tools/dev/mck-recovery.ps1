Write-Host ""
Write-Host "============================="
Write-Host "MCK RECOVERY v1.0"
Write-Host "============================="


Write-Host ""

Write-Host "[CHECK] Project"

Write-Host "MysticOS"


Write-Host ""

Write-Host "[CHECK] Git State"


$branch = git branch --show-current

$head = git log -1 --oneline

$commit = git log -1 --pretty=format:"%s"


$status = git status --porcelain


if ($status) {
    $tree = "MODIFIED"
}
else {
    $tree = "CLEAN"
}


Write-Host "Branch:"
Write-Host $branch


Write-Host ""

Write-Host "HEAD:"
Write-Host $head


Write-Host ""

Write-Host "Last Action:"
Write-Host $commit


Write-Host ""

Write-Host "Working Tree:"
Write-Host $tree


Write-Host ""

Write-Host "[CHECK] Environment"


Write-Host "Node:"
node -v


Write-Host "npm:"
npm -v


Write-Host ""

Write-Host "[CHECK] Recovery Status"


if ($tree -eq "CLEAN") {

    Write-Host "READY"

}
else {

    Write-Host "READY WITH LOCAL CHANGES"

}


Write-Host ""

Write-Host "============================="
Write-Host "RECOVERY COMPLETE"
Write-Host "============================="