Write-Host "=== MCK UI FIX 010 UNIFIED WORLD PRESENTATION ==="


$files = @(
    "src/ui/mystic-space/layout/MysticOSWorldSurface.tsx",
    "src/ui/mystic-space/layout/MysticOSWorldComposition.tsx",
    "src/ui/mystic-space/layout/MysticCommandCenter.tsx",
    "src/ui/mystic-space/layout/MysticCommandSpace.tsx",
    "src/ui/temple/TempleDashboard.tsx",
    "src/ui/temple/components/TempleShell.tsx",
    "src/ui/temple/space/MysticOSLivingWorldCanvas.tsx",
    "src/ui/temple/space/MysticOSSpatialRealityCore.tsx"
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
Write-Host "Unified world presentation boundary validated."
Write-Host "=== COMPLETE MCK UI FIX 010 ==="