Write-Host "======================================="
Write-Host "MCK-CONSCIOUSNESS-127.36"
Write-Host "THÁNH ĐIỆN Spatial Visual Layer Fix"
Write-Host "======================================="


$files = @(
"src/ui/temple/atmosphere/TempleAtmosphere.tsx",
"src/ui/temple/atmosphere/TempleAmbientMotion.tsx",
"src/ui/temple/atmosphere/TempleDynamicLight.tsx"
)


foreach ($file in $files) {

    if (!(Test-Path $file)) {
        Write-Host "[SKIP] Missing $file"
        continue
    }


    $content = Get-Content $file -Raw


    $content = $content.Replace(
        'position:"relative"',
        'position:"absolute"'
    )


    $content = $content.Replace(
        'minHeight:"100%"',
        'height:"100%"'
    )


    if ($content -notmatch 'pointerEvents') {

        $content = $content.Replace(
            'height:"100%",',
            'height:"100%",`r`n`r`n            pointerEvents:"none",'
        )

    }


    Set-Content `
        -Path $file `
        -Value $content `
        -Encoding UTF8


    Write-Host "[PATCHED] $file"
}


Write-Host ""
Write-Host "Spatial visual layer conversion complete"