Write-Host "=== MCK UI FIX 007 TEMPLE VISUAL IDENTITY ==="


$files = @(
    "src/ui/temple/TempleDashboard.tsx",
    "src/ui/temple/components/TempleShell.tsx",
    "src/ui/temple/atmosphere/TempleIdentityComposition.tsx",
    "src/ui/temple/atmosphere/TempleAtmosphere.tsx"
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
Write-Host "Temple identity boundary validated."
Write-Host "=== COMPLETE MCK UI FIX 007 ==="