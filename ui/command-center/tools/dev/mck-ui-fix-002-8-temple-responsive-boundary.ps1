Write-Host "================================"
Write-Host "MCK-UI-FIX-002.8 Temple Responsive Boundary"
Write-Host "================================"


$root = Get-Location


function Replace-FileContent(
    $file,
    $old,
    $new
){

    $path = Join-Path $root $file

    if(Test-Path $path){

        $content = Get-Content $path -Raw

        if($content.Contains($old)){

            $content =
                $content.Replace(
                    $old,
                    $new
                )

            Set-Content `
                -Path $path `
                -Value $content `
                -Encoding UTF8

            Write-Host "UPDATED $file"

        }
        else{

            Write-Host "SKIP $file"

        }

    }

}



# TempleShell viewport boundary

Replace-FileContent `
"src/ui/temple/TempleShell.tsx" `
'minHeight: "100vh"' `
'minHeight: "100dvh",

                height: "100dvh",

                maxHeight: "100dvh"'



# Spatial Command Surface flex boundary

Replace-FileContent `
"src/ui/temple/space/MysticOSSpatialCommandSurface.tsx" `
'position:"relative"' `
'display:"flex",

            flexDirection:"column",

            position:"relative",

            minHeight:0'



# Spatial Expansion boundary

Replace-FileContent `
"src/ui/temple/space/TempleSpatialExpansion.tsx" `
'height:

                "100%"' `
'height:

                "100%",

            minHeight:

                0,

            maxHeight:

                "100%"'



Write-Host ""
Write-Host "DONE"
Write-Host "Run npm run build"