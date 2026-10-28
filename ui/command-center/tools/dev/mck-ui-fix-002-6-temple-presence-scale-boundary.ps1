Write-Host "================================"
Write-Host "MCK-UI-FIX-002.6 Temple Presence Scale Boundary"
Write-Host "================================"


$targets = @(

"src/ui/temple/MysticOSPresence.tsx",

"src/ui/temple/atmosphere/MysticOSPresenceAura.tsx",

"src/ui/temple/atmosphere/TempleIdentityComposition.tsx",

"src/ui/temple/space/MysticOSSpatialComposition.tsx"

)


foreach($target in $targets){

    if(Test-Path $target){

        Write-Host "[BOUNDARY] $target"

    }

}


Write-Host "DONE"