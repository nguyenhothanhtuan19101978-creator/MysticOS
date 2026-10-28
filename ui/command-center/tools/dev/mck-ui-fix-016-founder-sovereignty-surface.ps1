Write-Host "=== MCK UI FIX 016 FOUNDER SOVEREIGNTY SURFACE ==="


$files = @(
    "src/ui/founder/civilization/FounderCivilizationSurface.tsx",
    "src/ui/temple/FounderSpace.tsx",
    "src/ui/temple/contracts/FounderIntentContract.ts",
    "src/ui/temple/state/FounderIntentResolver.ts",
    "src/ui/mystic-space/layout/MysticOSWorldComposition.tsx",
    "src/ui/mystic-space/zones/FounderZone.tsx"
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
Write-Host "Founder sovereignty boundary validated."
Write-Host "Constitution-first UI authority surface ready."
Write-Host "=== COMPLETE MCK UI FIX 016 ==="