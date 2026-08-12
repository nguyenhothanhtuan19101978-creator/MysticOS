# ============================================================
# MCK-UI-FIX-001 Temple Spatial Height Boundary Repair
# Purpose:
#   Remove nested viewport expansion causing infinite height UI
#   Restore single viewport Temple Surface architecture
# ============================================================

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================================"
Write-Host "MCK-UI-FIX-001 HEIGHT BOUNDARY REPAIR"
Write-Host "============================================"
Write-Host ""

$root = Get-Location

$files = @(
    "src\ui\temple\space\MysticOSSpatialCommandSurface.tsx",
    "src\ui\temple\space\TempleLivingSpaceSurface.tsx",
    "src\ui\temple\space\TempleSpatialExpansion.tsx",
    "src\ui\temple\atmosphere\TempleAtmosphere.tsx"
)

foreach($file in $files){

    if(!(Test-Path $file)){
        Write-Host "[SKIP] Missing $file"
        continue
    }

    Write-Host "[PATCH] $file"

    $content = Get-Content $file -Raw


    #
    # MysticOSSpatialCommandSurface
    #
    if($file -like "*MysticOSSpatialCommandSurface.tsx"){

        $content = $content.Replace(
            'height:
                                "100%"',
            'flex:
                                1,

                            minHeight:
                                0,

                            overflow:
                                "hidden"'
        )

    }


    #
    # TempleLivingSpaceSurface
    #
    if($file -like "*TempleLivingSpaceSurface.tsx"){

        $content = $content.Replace(
            'height:

                "100%"',
            'flex:

                1,


            minHeight:

                0,


            overflow:

                "hidden"'
        )

    }


    #
    # TempleSpatialExpansion
    #
    if($file -like "*TempleSpatialExpansion.tsx"){

        $content = $content.Replace(
            'height:

                "100%"',
            'flex:

                1,


            minHeight:

                0'
        )

    }


    #
    # TempleAtmosphere
    #
    if($file -like "*TempleAtmosphere.tsx"){

        $content = $content.Replace(
            'minHeight:"100%"',
            'height:"100%",


            flex:1,


            overflow:"hidden"'
        )

    }


    Set-Content `
        -Path $file `
        -Value $content `
        -Encoding UTF8
}


Write-Host ""
Write-Host "============================================"
Write-Host "HEIGHT BOUNDARY PATCH COMPLETE"
Write-Host "============================================"
Write-Host ""

Write-Host "NEXT:"
Write-Host "1. npm run build"
Write-Host "2. npm run dev"
Write-Host "3. Verify Temple viewport"