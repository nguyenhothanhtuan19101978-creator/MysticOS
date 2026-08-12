Write-Host "================================"
Write-Host "MCK-UI-FIX-002.10 Temple Flex Ownership"
Write-Host "================================"


$files = @(
"src/ui/temple/space/MysticOSSpatialCommandSurface.tsx",
"src/ui/temple/space/MysticOSSpatialComposition.tsx",
"src/ui/temple/space/TempleSpatialExpansion.tsx",
"src/ui/temple/atmosphere/TempleAtmosphere.tsx"
)


foreach($file in $files){

    if(Test-Path $file){

        Copy-Item $file "$file.backup" -Force

        $content = Get-Content $file -Raw


        # remove common hard height ownership
        $content = $content -replace `
        'height:\s*"100%"', `
        'flex: 1,`n`n                minHeight: 0'


        $content = $content -replace `
        'height:\s*''100%''', `
        'flex: 1,`n`n                minHeight: 0'


        Set-Content `
        $file `
        $content `
        -Encoding utf8


        Write-Host "UPDATED $file"

    }

}


Write-Host ""
Write-Host "Checking remaining hard heights..."
Write-Host ""


Get-ChildItem src/ui/temple -Recurse -File |
Select-String 'height:\s*"100%"|height:\s:''100%'''


Write-Host ""
Write-Host "DONE"