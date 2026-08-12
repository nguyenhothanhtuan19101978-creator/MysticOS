Write-Host "================================"
Write-Host "MCK-UI-FIX-002.9 Temple Hard Height Removal"
Write-Host "================================"


$root = Get-Location


function Update-File(
    $file,
    $replacements
){

    $path = Join-Path $root $file


    if(!(Test-Path $path)){

        Write-Host "NOT FOUND $file"
        return

    }


    $content = Get-Content $path -Raw


    foreach($item in $replacements){

        $old = $item[0]
        $new = $item[1]


        if($content.Contains($old)){

            $content =
                $content.Replace(
                    $old,
                    $new
                )

            Write-Host "UPDATED $file"

        }

    }


    Set-Content `
        -Path $path `
        -Value $content `
        -Encoding UTF8

}



# Living Space 520px removal

Update-File `
"src/ui/temple/space/MysticOSLivingSpaceSurface.tsx" `
@(


    @(
    'minHeight:"520px"',
    'minHeight:0'
    ),


    @(
    'height:"100%"',
    'height:"100%",

                minHeight:0,

                overflow:"hidden"'
    )

)



# Space Anchor 260px removal

Update-File `
"src/ui/temple/space/MysticOSSpaceAnchor.tsx" `
@(


    @(
    'minHeight:"260px"',
    'minHeight:0'
    )

)



# Spatial Zone 360px removal

Update-File `
"src/ui/temple/space/MysticOSSpatialZone.tsx" `
@(


    @(
    'minHeight:"360px"',
    'minHeight:0'
    )

)



Write-Host ""
Write-Host "MCK-UI-FIX-002.9 DONE"
Write-Host "Run npm run build"