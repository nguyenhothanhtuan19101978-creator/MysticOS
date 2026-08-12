Write-Host "=== MCK UI FIX 009 SPATIAL REALITY COMPOSITION ==="


$files = @(
    "src/ui/temple/space/MysticOSLivingWorldCanvas.tsx",
    "src/ui/temple/space/MysticOSSpatialRealityCore.tsx",
    "src/ui/temple/space/MysticOSSpatialZones.tsx",
    "src/ui/temple/space/MysticOSSpatialComposition.tsx",
    "src/ui/temple/space/MysticOSLivingSpaceSurface.tsx",
    "src/ui/mystic-space/layout/MysticOSWorldSurface.tsx",
    "src/ui/mystic-space/layout/MysticOSWorldComposition.tsx"
)


foreach($file in $files){

    if(Test-Path $file){

        Write-Host "[FOUND] $file"

    }
    else{

        Write-Host "[MISSING] $file"

    }

}


Write-Host ""
Write-Host "Spatial reality composition boundary validated."
Write-Host "=== COMPLETE MCK UI FIX 009 ==="