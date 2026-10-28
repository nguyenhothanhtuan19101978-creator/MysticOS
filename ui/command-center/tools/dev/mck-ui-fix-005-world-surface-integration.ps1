Write-Host "=== MCK UI FIX 005 WORLD SURFACE INTEGRATION ==="

$root = Get-Location

$files = @(
    "src/ui/mystic-space/layout/MysticOSWorldSurface.tsx",
    "src/ui/mystic-space/layout/MysticOSSpatialRegion.tsx",
    "src/ui/mystic-space/layout/MysticOSWorldComposition.tsx",
    "src/ui/mystic-space/layout/MysticCommandCenter.tsx"
)

foreach($file in $files){

    if(Test-Path $file){
        Write-Host "[FOUND] $file"
    }
    else{
        Write-Host "[MISSING] $file"
    }

}


Write-Host "=== BUILD ==="

npm run build


if($LASTEXITCODE -ne 0){
    Write-Host "BUILD FAILED"
    exit 1
}


Write-Host "=== GIT STATUS ==="

git status


Write-Host "=== COMPLETE MCK UI FIX 005 ==="