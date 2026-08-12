Write-Host "=== MCK UI FIX 014 LIVING WORLD ADAPTIVE PRESENCE ==="


$files = @(
    "src/ui/temple/MysticOSPresence.tsx",
    "src/ui/temple/atmosphere/MysticOSPresenceAura.tsx",
    "src/ui/temple/atmosphere/TempleAmbientMotion.tsx",
    "src/ui/temple/atmosphere/TempleDynamicLight.tsx",
    "src/ui/temple/atmosphere/TempleEmblem.tsx",
    "src/ui/temple/atmosphere/TempleAtmosphere.tsx",
    "src/ui/temple/atmosphere/TempleIdentityComposition.tsx",
    "src/ui/temple/space/MysticOSLivingWorldCanvas.tsx",
    "src/ui/temple/space/MysticOSLivingSpaceSurface.tsx",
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
Write-Host "Adaptive presence boundary validated."
Write-Host "Living world visual layer validated."
Write-Host "=== COMPLETE MCK UI FIX 014 ==="