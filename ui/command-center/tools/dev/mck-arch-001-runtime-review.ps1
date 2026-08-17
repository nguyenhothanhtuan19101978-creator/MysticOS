# ==========================================================
# MCK-ARCH-001
# MysticOS Runtime Architecture Review
#
# Purpose:
# - Detect runtime roots
# - Detect visual composition paths
# - Detect duplicate surface ownership
# - Produce architecture evidence
# ==========================================================

Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-ARCH-001"
Write-Host " MysticOS Runtime Architecture Review"
Write-Host "=============================================="
Write-Host ""


$root = Get-Location


Write-Host "Checking App entry..."

$app =
Get-Content "src\App.tsx" -ErrorAction SilentlyContinue


if ($app -match "MysticOSSpatialCompositionRoot") {

    Write-Host "[PASS] Runtime Root: MysticOSSpatialCompositionRoot"

}
else {

    Write-Host "[WARN] Runtime Root not detected"

}



Write-Host ""
Write-Host "Checking Composition paths..."



$world =
Select-String `
-Path "src\ui\**\*.tsx" `
-Pattern "MysticOSWorldComposition" `
-ErrorAction SilentlyContinue



if ($world) {

    Write-Host "[FOUND] MysticOSWorldComposition"

}
else {

    Write-Host "[MISSING] MysticOSWorldComposition"

}



$templeSurface =
Select-String `
-Path "src\ui\**\*.tsx" `
-Pattern "SpatialTempleShellSurface" `
-ErrorAction SilentlyContinue



if ($templeSurface) {

    Write-Host "[FOUND] SpatialTempleShellSurface"

}
else {

    Write-Host "[MISSING] SpatialTempleShellSurface"

}



Write-Host ""
Write-Host "Checking Temple ownership..."



$templeShell =
Select-String `
-Path "src\ui\**\*.tsx" `
-Pattern "<TempleShell" `
-ErrorAction SilentlyContinue



$count = $templeShell.Count



Write-Host "TempleShell occurrences: $count"



if ($count -gt 1) {

    Write-Host "[WARNING] Multiple Temple owners detected"

}
else {

    Write-Host "[PASS] Single Temple owner detected"

}



Write-Host ""
Write-Host "Checking Reality runtime..."



$reality =
Select-String `
-Path "src\ui\**\*.tsx" `
-Pattern "MysticReality3DRenderer" `
-ErrorAction SilentlyContinue



if ($reality) {

    Write-Host "[PASS] Reality 3D Renderer detected"

}
else {

    Write-Host "[WARN] Reality Renderer not detected"

}



Write-Host ""
Write-Host "Generating review evidence..."



$report = @"

MCK-ARCH-001 RUNTIME REVIEW

Runtime Root:
MysticOSSpatialCompositionRoot

Detected:

World Composition:
$([bool]$world)

Spatial Temple Surface:
$([bool]$templeSurface)

TempleShell Count:
$count

Reality Renderer:
$([bool]$reality)


Architecture Risk:

$(if($count -gt 1) {
"Multiple visual ownership paths detected"
}
else {
"Single ownership path"
})


Decision Required:

ACTIVE RUNTIME:
____________________

FROZEN RUNTIME:
____________________

TEMPLE OWNER:
____________________

REALITY OWNER:
____________________

FOUNDER OWNER:
____________________

"@


$out =
"mck-arch-001-runtime-review-report.txt"


$report |
Out-File $out -Encoding utf8



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-ARCH-001 COMPLETE"
Write-Host " Report:"
Write-Host $out
Write-Host "=============================================="