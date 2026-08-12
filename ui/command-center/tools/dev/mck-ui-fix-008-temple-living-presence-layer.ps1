Write-Host "=== MCK UI FIX 008 TEMPLE LIVING PRESENCE LAYER ==="


$files = @(
    "src/ui/temple/MysticOSPresence.tsx",
    "src/ui/temple/atmosphere/MysticOSPresenceAura.tsx",
    "src/ui/temple/atmosphere/TempleAmbientMotion.tsx",
    "src/ui/temple/atmosphere/TempleEmblem.tsx",
    "src/ui/temple/atmosphere/TempleIdentityComposition.tsx",
    "src/ui/temple/components/TempleShell.tsx"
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
Write-Host "Living Presence boundary validation complete."
Write-Host "=== COMPLETE MCK UI FIX 008 ==="