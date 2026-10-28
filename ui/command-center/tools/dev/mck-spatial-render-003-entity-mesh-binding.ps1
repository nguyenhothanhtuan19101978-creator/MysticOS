$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-003 ==="
Write-Host "Reality Entity Mesh Binding"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/render3d/entity",
"src/ui/mystic-space/render3d/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/7] Entity Mesh Contract"



@'
export type RealityEntityType =

    | "temple"
    | "presence"
    | "intelligence"
    | "civilization";



export interface RealityEntityMeshBinding {


entityId:string;


entityType:RealityEntityType;


position:[

number,

number,

number

];


scale:number;


}
'@ | Set-Content `
"src/ui/mystic-space/render3d/contracts/RealityEntityMeshBinding.ts"



Write-Host "[2/7] Mesh Binding Runtime"



@'
import type {

RealityEntityMeshBinding

} from "../contracts/RealityEntityMeshBinding";



export class RealityEntityMeshBindingRuntime {


private bindings:
RealityEntityMeshBinding[]=[];



bind(

binding:RealityEntityMeshBinding

){

this.bindings.push(binding);

}



getBindings(){

return this.bindings;

}


}
'@ | Set-Content `
"src/ui/mystic-space/render3d/entity/RealityEntityMeshBindingRuntime.ts"



Write-Host "[3/7] Create Mesh Projection"



@'
import type {

RealityEntityMeshBinding

} from "../contracts/RealityEntityMeshBinding";



export function projectEntityMesh(

entity:RealityEntityMeshBinding

){


return {


id:entity.entityId,


position:entity.position,


scale:entity.scale,


meshType:entity.entityType



};


}
'@ | Set-Content `
"src/ui/mystic-space/render3d/entity/RealityEntityMeshProjection.ts"



Write-Host "[4/7] Export"



@'
export {
RealityEntityMeshBindingRuntime
}
from "./entity/RealityEntityMeshBindingRuntime";


export {
projectEntityMesh
}
from "./entity/RealityEntityMeshProjection";
'@ | Set-Content `
"src/ui/mystic-space/render3d/index.ts"



Write-Host "[5/7] Evidence"



@"
{
 "mck":"MCK-SPATIAL-RENDER-003",
 "name":"Reality Entity Mesh Binding",
 "status":"implemented",
 "layer":"entity-mesh-binding"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-render-003.json"



Write-Host "[6/7] Validation"



npx tsc --noEmit


if($LASTEXITCODE -ne 0){

throw "TypeScript failed"

}



npm run build


if($LASTEXITCODE -ne 0){

throw "Build failed"

}



Write-Host "[7/7] Architecture"



npx tsx tools/architecture/run.ts


if($LASTEXITCODE -ne 0){

throw "Architecture validation failed"

}



Write-Host ""
Write-Host "MCK-SPATIAL-RENDER-003 COMPLETE"