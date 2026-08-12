Write-Host "================================"
Write-Host "MCK-UI-FIX-002.4 Temple Inner Layer Flex Containment"
Write-Host "================================"


# TempleShell
$file="src/ui/temple/TempleShell.tsx"

$content = Get-Content $file -Raw

$content = $content.Replace(
'position: "relative"',
'display: "flex",`r`n`r`n                flexDirection: "column",`r`n`r`n                position: "relative"'
)

Set-Content $file $content



# MysticOSSpatialCommandSurface
$file="src/ui/temple/space/MysticOSSpatialCommandSurface.tsx"

$content = Get-Content $file -Raw

$content = $content.Replace(
'position:`r`n                                "relative"',
'display:`r`n                                "flex",`r`n`r`n                            flex:`r`n                                "1",`r`n`r`n                            minHeight:`r`n                                0,`r`n`r`n                            position:`r`n                                "relative"'
)

Set-Content $file $content



# TempleLivingSpaceSurface
$file="src/ui/temple/space/TempleLivingSpaceSurface.tsx"

$content = Get-Content $file -Raw

$content = $content.Replace(
'position:`r`n            "relative"',
'display:`r`n            "flex",`r`n`r`n            flex:`r`n            1,`r`n`r`n            minHeight:`r`n            0,`r`n`r`n            position:`r`n            "relative"'
)

Set-Content $file $content



# TempleSpatialExpansion
$file="src/ui/temple/space/TempleSpatialExpansion.tsx"

$content = Get-Content $file -Raw

$content = $content.Replace(
'position:`r`n            "relative"',
'display:`r`n            "flex",`r`n`r`n            flex:`r`n            1,`r`n`r`n            minHeight:`r`n            0,`r`n`r`n            position:`r`n            "relative"'
)

Set-Content $file $content



# Atmosphere containment
$file="src/ui/temple/atmosphere/TempleAtmosphere.tsx"

$content = Get-Content $file -Raw

$content = $content.Replace(
'position:"relative"',
'display:"flex",`r`n`r`n            flex:"1",`r`n`r`n            minHeight:0,`r`n`r`n            position:"relative"'
)

Set-Content $file $content



Write-Host "DONE"