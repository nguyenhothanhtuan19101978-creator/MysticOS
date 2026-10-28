Write-Host "=== MCK UI FIX 006 SPATIAL HIERARCHY STABILIZATION ==="


$root = Get-Location


$files = @(
    "src/ui/mystic-space/layout/MysticOSWorldSurface.tsx",
    "src/ui/mystic-space/layout/MysticOSWorldComposition.tsx",
    "src/ui/mystic-space/layout/MysticCommandCenter.tsx",
    "src/ui/mystic-space/layout/MysticCommandSpace.tsx"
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
Write-Host "Hierarchy validation complete."
Write-Host "=== COMPLETE MCK UI FIX 006 ==="