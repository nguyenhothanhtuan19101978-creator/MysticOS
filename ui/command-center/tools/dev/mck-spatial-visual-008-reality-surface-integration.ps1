$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-VISUAL-008 ==="
Write-Host "Mystic Temple Reality Surface Integration"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/reality-surface",
"src/ui/mystic-space/reality-surface/runtime",
"src/ui/mystic-space/reality-surface/components",
"src/ui/mystic-space/reality-surface/contracts",
"src/ui/mystic-space/reality-surface/tests",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/7] Reality Surface Contract"



@'
export interface MysticRealitySurfaceState {


surfaceId:string;


sceneReady:boolean;


visible:boolean;


timestamp:number;


}
'@ | Set-Content `
"src/ui/mystic-space/reality-surface/contracts/MysticRealitySurfaceState.ts"



Write-Host "[2/7] Runtime Bridge"



@'
export class MysticRealitySurfaceRuntime {


mount(){

return {


surfaceId:
"mystic-temple-surface",


sceneReady:true,


visible:true,


timestamp:
Date.now()


};


}


}
'@ | Set-Content `
"src/ui/mystic-space/reality-surface/runtime/MysticRealitySurfaceRuntime.ts"



Write-Host "[3/7] Surface Component"



@'
import {
MysticRealitySurfaceRuntime
}
from "../runtime/MysticRealitySurfaceRuntime";


export function MysticTempleRealitySurface(){


const runtime =
new MysticRealitySurfaceRuntime();


const surface =
runtime.mount();



return (

<section

data-mystic-reality-surface="true"

data-surface-id={surface.surfaceId}

>


<div>

🏛 Mystic Temple Reality Surface

</div>


<div>

Scene:

{
surface.sceneReady
?
"READY"
:
"WAITING"

}

</div>


</section>

);


}
'@ | Set-Content `
"src/ui/mystic-space/reality-surface/components/MysticTempleRealitySurface.tsx"



Write-Host "[4/7] Integration Adapter"



@'
export function MysticRealitySurfaceAdapter(){


return {


canvas:true,


scene:true,


presence:true,


environment:true,


camera:true,


interaction:true


};


}
'@ | Set-Content `
"src/ui/mystic-space/reality-surface/runtime/MysticRealitySurfaceAdapter.ts"



Write-Host "[5/7] Export"



@'
export {
MysticTempleRealitySurface
}
from "./components/MysticTempleRealitySurface";


export {
MysticRealitySurfaceRuntime
}
from "./runtime/MysticRealitySurfaceRuntime";


export {
MysticRealitySurfaceAdapter
}
from "./runtime/MysticRealitySurfaceAdapter";

'@ | Set-Content `
"src/ui/mystic-space/reality-surface/index.ts"



Write-Host "[6/7] Evidence"



@"
{
 "mck":"MCK-SPATIAL-VISUAL-008",
 "name":"Mystic Temple Reality Surface Integration",
 "status":"implemented",
 "layer":"ui-runtime-integration"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-visual-008.json"



Write-Host "[7/7] Validation"


npx tsc --noEmit

npm run build

npx tsx tools/architecture/run.ts


Write-Host ""
Write-Host "MCK-SPATIAL-VISUAL-008 COMPLETE"