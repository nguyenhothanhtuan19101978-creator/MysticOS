$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-VISUAL-011 ==="
Write-Host "MysticOS Living Scene Root Binding"
Write-Host ""

$target =
"src/ui/mystic-space/layout/MysticOSWorldComposition.tsx"


$backup =
"$target.mck011.backup"



Write-Host "[1/6] Backup World Composition"

Copy-Item `
$target `
$backup `
-Force



Write-Host "[2/6] Inject Living Scene Import"


$content =
Get-Content `
$target `
-Raw



if(
$content -notmatch "MysticTempleLivingScene"
){

$content =
$content.Replace(

'import {
    MysticCommandCenter
} from "./MysticCommandCenter";',

'import {
    MysticCommandCenter
} from "./MysticCommandCenter";


import {
    MysticTempleLivingScene
} from "../living-scene";'

)

}



Write-Host "[3/6] Inject Reality Scene Node"



if(
$content -notmatch 'id="reality"'
){

$content =
$content.Replace(

'<RealityWorldBridge>',


'<RealityWorldBridge>


<SpatialWorldNode

    id="reality"

    zone="reality"

>


    <MysticTempleLivingScene />


</SpatialWorldNode>'

)

}



Write-Host "[4/6] Write Updated Component"


Set-Content `
$target `
$content



Write-Host "[5/6] Evidence"


@"
{
 "mck":"MCK-SPATIAL-VISUAL-011",
 "name":"MysticOS Living Scene Root Binding",
 "status":"implemented",
 "target":"MysticOSWorldComposition",
 "layer":"root-render-binding"
}
"@ | Set-Content "tools/dev/evidence/mck-spatial-visual-011.json"



Write-Host "[6/6] Validation"


npx tsc --noEmit

npm run build

npx tsx tools/architecture/run.ts



Write-Host ""

Write-Host "MCK-SPATIAL-VISUAL-011 COMPLETE"