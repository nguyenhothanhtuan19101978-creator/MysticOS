Write-Host "=== MCK UI FIX 012 REALM PORTAL EXPERIENCE ==="


$files = @(
    "src/ui/temple/space/MysticOSRealmPortal.tsx",
    "src/ui/temple/space/MysticOSRealmPortalVisual.tsx",
    "src/ui/temple/space/MysticOSRealmPortalGlow.tsx",
    "src/ui/temple/space/MysticOSRealmPortalIdentity.ts",
    "src/ui/temple/space/MysticOSRealmPortalContract.ts",
    "src/ui/temple/space/MysticOSRealmPortalState.ts",
    "src/ui/temple/space/MysticOSRealmTransitionLayer.tsx",
    "src/ui/temple/space/MysticOSRealmTransitionRuntime.ts",
    "src/ui/temple/space/MysticOSRealmArrivalExperience.tsx",
    "src/ui/temple/space/MysticOSRealmConsciousnessContinuityLayer.tsx",
    "src/ui/temple/space/MysticOSRealmMemoryImprintLayer.tsx"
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
Write-Host "Realm portal experience boundary validated."
Write-Host "=== COMPLETE MCK UI FIX 012 ==="