$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-001.1 ==="
Write-Host "React Type Import Stabilization"
Write-Host ""


$file =
"src/ui/mystic-space/render3d/components/MysticReality3DRenderer.tsx"


$content =
Get-Content $file -Raw



$content =
$content.Replace(
'import {
    ReactNode
} from "react";',
'import type {
    ReactNode
} from "react";'
)



Set-Content `
$file `
$content



Write-Host "[1/3] Type Import Fixed"



npx tsc --noEmit


if($LASTEXITCODE -ne 0){

throw "TypeScript failed"

}



Write-Host "[2/3] Build"



npm run build


if($LASTEXITCODE -ne 0){

throw "Build failed"

}



Write-Host "[3/3] Architecture"



npx tsx tools/architecture/run.ts



Write-Host ""
Write-Host "MCK-SPATIAL-RENDER-001.1 COMPLETE"