<#
MCK-UI-REALITY-011.1
MysticOS Visual Identity Runtime Binding

Purpose:
Bind Visual Identity Layer into MysticOS World Composition.

Rules:
- Do not replace 3D runtime
- Do not modify TempleShell
- Do not move Founder Zone
- Only add identity composition layer
#>


Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-UI-REALITY-011.1"
Write-Host " Visual Identity Runtime Binding"
Write-Host "=============================================="
Write-Host ""


$file =
"src/ui/mystic-space/layout/MysticOSWorldComposition.tsx"


if (!(Test-Path $file)) {

    Write-Host "ERROR: MysticOSWorldComposition.tsx not found"

    exit 1

}



$content =
Get-Content $file -Raw



if ($content -notmatch "MysticOSVisualIdentityComposition") {


$importBlock = @'

import {
    MysticOSVisualIdentityComposition
}
from "../identity/MysticOSVisualIdentityComposition";

'@


$content =
$content.Replace(
'import type {
    ReactNode
}
from "react";',
'import type {
    ReactNode
}
from "react";
' + $importBlock
)



$layer = @'


            <div

                className="
                    absolute
                    inset-0
                    z-20
                    pointer-events-none
                "

                data-layer="visual-identity"

            >

                <MysticOSVisualIdentityComposition />


            </div>


'@



$content =
$content.Replace(

'
            <div

                className="
                    absolute
                    inset-0
                    z-30
                    pointer-events-auto
                "',

$layer + '
            <div

                className="
                    absolute
                    inset-0
                    z-30
                    pointer-events-auto
                "'

)


Set-Content `
    -Path $file `
    -Value $content `
    -Encoding UTF8


}



Write-Host ""
Write-Host "MCK-UI-REALITY-011.1 COMPLETE"
Write-Host "Visual Identity Runtime Binding created"
Write-Host ""