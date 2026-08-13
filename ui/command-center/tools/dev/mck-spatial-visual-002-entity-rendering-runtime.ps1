$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-VISUAL-002 ==="
Write-Host "Spatial Entity Rendering Runtime"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/reality-canvas/entity",
"src/ui/mystic-space/reality-canvas/entity/runtime",
"src/ui/mystic-space/reality-canvas/entity/renderers",
"src/ui/mystic-space/reality-canvas/entity/contracts",
"src/ui/mystic-space/reality-canvas/entity/tests",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/7] Entity Render Contract"



@'
export interface SpatialEntityRenderState {


entityId:string;


entityType:string;


position:{


x:number;


y:number;


z:number;


};


visible:boolean;


timestamp:number;


}
'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/entity/contracts/SpatialEntityRenderState.ts"



Write-Host "[2/7] Entity Descriptor"



@'
export interface SpatialEntityDescriptor {


id:string;


name:string;


type:
| "temple"
| "presence"
| "memory"
| "intelligence";


}


'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/entity/contracts/SpatialEntityDescriptor.ts"



Write-Host "[3/7] Entity Runtime"



@'
import type {
SpatialEntityDescriptor
}
from "../contracts/SpatialEntityDescriptor";


export class SpatialEntityRenderingRuntime {


render(
entity:SpatialEntityDescriptor
){


return {


entityId:
entity.id,


entityType:
entity.type,


position:{


x:0,


y:0,


z:0


},


visible:true,


timestamp:
Date.now()


};


}


}
'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/entity/runtime/SpatialEntityRenderingRuntime.ts"



Write-Host "[4/7] Entity Renderer"



@'
import {
SpatialEntityRenderingRuntime
}
from "../runtime/SpatialEntityRenderingRuntime";


export function SpatialEntityRenderer(){


const runtime =
new SpatialEntityRenderingRuntime();


const entity =
runtime.render({


id:"mystic-temple",


name:"Mystic Temple",


type:"temple"


});



return (

<div

data-spatial-entity="true"

data-entity-id={entity.entityId}

>

🏛

{entity.entityType}


</div>

);


}
'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/entity/renderers/SpatialEntityRenderer.tsx"



Write-Host "[5/7] Entity Layer Export"



@'
export {
SpatialEntityRenderer
}
from "./renderers/SpatialEntityRenderer";


export {
SpatialEntityRenderingRuntime
}
from "./runtime/SpatialEntityRenderingRuntime";

'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/entity/index.ts"



Write-Host "[6/7] Runtime Evidence"



@"
{
 "mck":"MCK-SPATIAL-VISUAL-002",
 "name":"Spatial Entity Rendering Runtime",
 "status":"implemented",
 "layer":"visual-runtime"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-visual-002.json"



Write-Host "[7/7] Validation"



npx tsc --noEmit

npm run build

npx tsx tools/architecture/run.ts


Write-Host ""
Write-Host "MCK-SPATIAL-VISUAL-002 COMPLETE"