Write-Host "================================"
Write-Host "MCK-UI-FIX-002.3 Temple Viewport Constraint"
Write-Host "================================"


# TempleShell
$file="src/ui/temple/TempleShell.tsx"

$content = Get-Content $file -Raw

$content = $content.Replace(
'minHeight: "100vh",',
'height: "100vh",`r`n`r`n                maxHeight: "100vh",'
)

Set-Content $file $content


# MysticOSSpatialCommandSurface
$file="src/ui/temple/space/MysticOSSpatialCommandSurface.tsx"

$content = Get-Content $file -Raw

$content = $content.Replace(
'height:`r`n                                "100%"',
'height:`r`n                                "100vh",`r`n`r`n                            maxHeight:`r`n                                "100vh",`r`n`r`n                            overflow:`r`n                                "hidden"'
)

Set-Content $file $content


# TempleAtmosphere
$file="src/ui/temple/atmosphere/TempleAtmosphere.tsx"

$content = Get-Content $file -Raw

$content = $content.Replace(
'minHeight:"100%"',
'height:"100%"'
)

Set-Content $file $content


# TempleAmbientMotion
$file="src/ui/temple/atmosphere/TempleAmbientMotion.tsx"

$content = Get-Content $file -Raw

$content = $content.Replace(
'minHeight:',
'height:'
)

Set-Content $file $content


Write-Host "DONE"