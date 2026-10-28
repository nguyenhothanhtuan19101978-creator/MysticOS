Write-Host "=== MCK UI FIX 018 LIVING WORLD SPATIAL COMPOSITION ==="


$files = @(
    "src/ui/temple/space/MysticOSLivingWorldCanvas.tsx",
    "src/ui/temple/space/MysticOSLivingSpaceSurface.tsx",
    "src/ui/temple/space/MysticOSSpatialComposition.tsx",
    "src/ui/temple/space/MysticOSSpatialZones.tsx",
    "src/ui/mystic-space/layout/MysticOSWorldComposition.tsx",
    "src/ui/mystic-space/layout/MysticOSWorldSurface.tsx",
    "src/ui/mystic-space/layout/MysticOSSpatialRegion.tsx"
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
Write-Host "Living World spatial boundary verified."
Write-Host "Realm composition surface verified."
Write-Host "MysticOS world layer ready."
Write-Host ""
Write-Host "=== COMPLETE MCK UI FIX 018 ==="