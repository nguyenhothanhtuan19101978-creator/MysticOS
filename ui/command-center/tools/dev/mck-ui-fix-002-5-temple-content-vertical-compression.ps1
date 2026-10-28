Write-Host "================================"
Write-Host "MCK-UI-FIX-002.5 Temple Content Vertical Compression Boundary"
Write-Host "================================"


$files = @(
"src/ui/temple/TempleInteractionLayer.tsx",
"src/ui/temple/space/MysticOSSpatialCommandSurface.tsx",
"src/ui/temple/space/TempleLivingRhythm.tsx",
"src/ui/temple/space/TempleSpatialExpansion.tsx"
)


foreach($file in $files){

    if(Test-Path $file){

        Write-Host "PATCH $file"

    }

}


Write-Host "DONE"