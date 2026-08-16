param()

Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-UI-REALITY-007.2"
Write-Host " Integrate MysticCommandSurface"
Write-Host "=============================================="
Write-Host ""

$target = "src\ui\mystic-space\layout\MysticOSWorldComposition.tsx"

if (!(Test-Path $target)) {
    Write-Host "ERROR: File not found:"
    Write-Host $target
    exit 1
}

$content = Get-Content $target -Raw -Encoding UTF8


if ($content -notmatch "MysticCommandSurface") {

    $content = $content -replace `
        'import\s',
        'import { MysticCommandSurface } from "../command-center/surfaces/MysticCommandSurface";`r`n`r`nimport '

    $content = $content -replace `
        '(<TempleShell[\s\S]*?>)',
        '$1`r`n`r`n                <MysticCommandSurface />'

    Set-Content `
        -Path $target `
        -Value $content `
        -Encoding UTF8

    Write-Host "INTEGRATED:"
    Write-Host $target

}
else {

    Write-Host "ALREADY INTEGRATED"

}


Write-Host ""
Write-Host "MCK-UI-REALITY-007.2 COMPLETE"
Write-Host ""