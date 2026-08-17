<#
MCK-UI-REALITY-013.1
Debug Overlay Runtime Binding

Purpose:
Bind MysticOSSpatialDebugOverlay into
MysticOSWorldComposition temporarily.

Rules:
- Debug only
- No layout modification
- No zone movement
- No contract change
#>


Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-UI-REALITY-013.1"
Write-Host " Debug Overlay Runtime Binding"
Write-Host "=============================================="
Write-Host ""


$world =
"src/ui/mystic-space/layout/MysticOSWorldComposition.tsx"



$import =
'import { MysticOSSpatialDebugOverlay } from "../debug/MysticOSSpatialDebugOverlay";'



if(!(Test-Path $world)){

    Write-Host "[FAIL] World Composition not found"

    exit 1

}



$content =
Get-Content $world -Raw



if(
    $content -notmatch
    "MysticOSSpatialDebugOverlay"
){

    $content =
$content.Replace(

'import {',
"$import`r`n`r`nimport {"

)



}



$marker =
"</div>`r`n`r`n"



$overlay =
@'

                {/* MCK-UI-REALITY-013.1 DEBUG */}

                {
                    import.meta.env.DEV && (
                        <MysticOSSpatialDebugOverlay />
                    )
                }

'@



if(
    $content -notmatch
    "MCK-UI-REALITY-013.1 DEBUG"
){


    $index =
$content.LastIndexOf("</div>")


    if($index -gt 0){


        $content =
            $content.Insert(
                $index,
                $overlay
            )

    }

}



Set-Content `
    -Path $world `
    -Value $content `
    -Encoding UTF8



Write-Host ""
Write-Host "MCK-UI-REALITY-013.1 COMPLETE"
Write-Host "Debug overlay bound to runtime"
Write-Host ""