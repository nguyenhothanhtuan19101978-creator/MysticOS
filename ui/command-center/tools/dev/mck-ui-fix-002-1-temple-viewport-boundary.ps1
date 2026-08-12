# ============================================================
# MCK-UI-FIX-002.1
# Temple Viewport Boundary Repair
# ============================================================

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================================"
Write-Host "MCK-UI-FIX-002.1 VIEWPORT BOUNDARY"
Write-Host "============================================"


# TempleShell
$file = "src\ui\temple\TempleShell.tsx"

if(Test-Path $file){

    Write-Host "[PATCH] TempleShell"

    $content = Get-Content $file -Raw


    $content = $content.Replace(
'minHeight: "100vh",',
'height: "100vh",'
)


    $content = $content.Replace(
'width: "100%",


                background:',
'width: "100%",


                display: "flex",


                flexDirection: "column",


                overflow: "hidden",


                background:'
)


    Set-Content `
        -Path $file `
        -Value $content `
        -Encoding UTF8
}


# TempleInteractionLayer
$file = "src\ui\temple\TempleInteractionLayer.tsx"


if(Test-Path $file){

    Write-Host "[PATCH] TempleInteractionLayer"


    $content = Get-Content $file -Raw


    if($content -notmatch 'flex:1'){

        $content = $content.Replace(
'position:',
'flex: 1,


            minHeight: 0,


            position:'
        )

    }


    Set-Content `
        -Path $file `
        -Value $content `
        -Encoding UTF8
}



Write-Host ""
Write-Host "============================================"
Write-Host "MCK-UI-FIX-002.1 COMPLETE"
Write-Host "============================================"