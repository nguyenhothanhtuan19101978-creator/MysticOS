$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-002 ==="
Write-Host "Reality Scene Graph Runtime"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/render3d/scene",
"src/ui/mystic-space/render3d/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/7] Scene Graph Contract"



@'
export type RealitySceneNodeType =

    | "root"
    | "temple"
    | "presence"
    | "intelligence"
    | "civilization";



export interface RealitySceneNode {

    id:string;

    type:RealitySceneNodeType;

    position:[
        number,
        number,
        number
    ];

    children:RealitySceneNode[];

}
'@ | Set-Content `
"src/ui/mystic-space/render3d/contracts/RealitySceneNode.ts"



Write-Host "[2/7] Scene Graph Runtime"



@'
import type {
    RealitySceneNode
} from "../contracts/RealitySceneNode";



export class RealitySceneGraphRuntime {


root:RealitySceneNode = {


id:"reality-root",

type:"root",

position:[
0,
0,
0
],

children:[]


};



add(node:RealitySceneNode){

this.root.children.push(node);

}



getRoot(){

return this.root;

}


}
'@ | Set-Content `
"src/ui/mystic-space/render3d/scene/RealitySceneGraphRuntime.ts"



Write-Host "[3/7] Create 3D Nodes"



@'
import type {
    RealitySceneNode
} from "../contracts/RealitySceneNode";



export const MysticRealitySceneNodes:RealitySceneNode[] = [


{

id:"mystic-temple",

type:"temple",

position:[
0,
0,
0
],

children:[]

},


{

id:"presence-layer",

type:"presence",

position:[
0,
2,
0
],

children:[]

},


{

id:"intelligence-layer",

type:"intelligence",

position:[
0,
4,
0
],

children:[]

},


{

id:"civilization-layer",

type:"civilization",

position:[
0,
6,
0
],

children:[]

}


];
'@ | Set-Content `
"src/ui/mystic-space/render3d/scene/MysticRealitySceneNodes.ts"



Write-Host "[4/7] Export Runtime"



@'
export {
    RealitySceneGraphRuntime
}
from "./scene/RealitySceneGraphRuntime";


export {
    MysticRealitySceneNodes
}
from "./scene/MysticRealitySceneNodes";
'@ | Set-Content `
"src/ui/mystic-space/render3d/index.ts"



Write-Host "[5/7] Evidence"



@"
{
 "mck":"MCK-SPATIAL-RENDER-002",
 "name":"Reality Scene Graph Runtime",
 "status":"implemented",
 "layer":"3d-scene-graph-runtime"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-render-002.json"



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
Write-Host "MCK-SPATIAL-RENDER-002 COMPLETE"