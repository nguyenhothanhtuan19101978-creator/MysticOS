$files = @(
"src/ui/temple/MysticOSPresence.tsx",
"src/ui/temple/atmosphere/MysticOSPresenceAura.tsx",
"src/ui/temple/space/MysticOSLivingSpaceSurface.tsx",
"src/ui/temple/space/MysticOSSpatialZone.tsx"
)

foreach($file in $files){

    if(Test-Path $file){

        Write-Host "Processing $file"

        (Get-Content $file -Raw) `
        -replace 'height:"100vh"', 'height:"100%"' `
        -replace 'minHeight:"[0-9]+px"', 'minHeight:0' `
        -replace 'height:\s*"100%"', 'height:"100%"' |
        Set-Content $file
    }
}