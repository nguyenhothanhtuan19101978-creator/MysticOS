$root =
Get-Location


$branch =
git branch --show-current


$commit =
git rev-parse --short HEAD


$message =
git log -1 --pretty=%B


$status =
git status --porcelain


if ($status) {

    $tree =
    "DIRTY"

}
else {

    $tree =
    "CLEAN"

}


$date =
Get-Date -Format "yyyy-MM-dd HH:mm:ss"



$content = @"
# MysticOS Work Context Checkpoint


Created:

$date



## Git State


Branch:

$branch


Commit:

$commit


Message:

$message


Working Tree:

$tree



## Current Mission


MCK-BI-CANH-CONSULTATION-017


Council Autonomous Evidence Decision Bridge COMPLETE



## Resume Point


MCK-BI-CANH-CONSULTATION-018


Evidence Authority Evaluation Layer



## Rule


Do not rebuild completed architecture layers.

Continue from current milestone.

"@



$path =
"evidence/checkpoints/MCK-WORK-CONTEXT/latest-checkpoint.md"



Set-Content `
    -Path $path `
    -Value $content `
    -Encoding UTF8



Write-Host ""
Write-Host "CHECKPOINT SAVED"
Write-Host $path