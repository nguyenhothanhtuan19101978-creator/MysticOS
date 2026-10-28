$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-001 ==="
Write-Host "Reality 3D Renderer Foundation"
Write-Host ""


Write-Host "[1/8] Install 3D Runtime"


npm install three @react-three/fiber @react-three/drei



Write-Host "[2/8] Create Renderer Structure"



$dirs=@(

"src/ui/mystic-space/render3d",
"src/ui/mystic-space/render3d/components",
"src/ui/mystic-space/render3d/runtime",
"tools/dev/evidence"

)



foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[3/8] Create Reality 3D Scene Contract"



@'
export interface Reality3DSceneState {

    active:boolean;

    cameraMode:string;

    timestamp:number;

}
'@ | Set-Content `
"src/ui/mystic-space/render3d/Reality3DSceneState.ts"



Write-Host "[4/8] Create Scene Runtime"



@'
export class Reality3DSceneRuntime {


state={

active:true,

cameraMode:"temple",

timestamp:Date.now()

};


getState(){

return this.state;

}


}
'@ | Set-Content `
"src/ui/mystic-space/render3d/runtime/Reality3DSceneRuntime.ts"



Write-Host "[5/8] Create Canvas Renderer"



@'
import {
    Canvas
} from "@react-three/fiber";


import {
    OrbitControls
} from "@react-three/drei";


import {
    ReactNode
} from "react";



interface Props {

children:ReactNode;

}



export function MysticReality3DRenderer({

children

}:Props){


return (

<Canvas

camera={{

position:[
0,
3,
8
]

}}

>


<ambientLight />



{children}



<OrbitControls />

</Canvas>


);


}
'@ | Set-Content `
"src/ui/mystic-space/render3d/components/MysticReality3DRenderer.tsx"



Write-Host "[6/8] Create Export"



@'
export {
    MysticReality3DRenderer
}
from "./components/MysticReality3DRenderer";


export {
    Reality3DSceneRuntime
}
from "./runtime/Reality3DSceneRuntime";
'@ | Set-Content `
"src/ui/mystic-space/render3d/index.ts"



Write-Host "[7/8] Evidence"



@"
{
 "mck":"MCK-SPATIAL-RENDER-001",
 "name":"Reality 3D Renderer Foundation",
 "status":"implemented",
 "layer":"webgl-render-foundation"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-render-001.json"



Write-Host "[8/8] Validation"



npx tsc --noEmit


if($LASTEXITCODE -ne 0){

throw "TypeScript failed"

}



npm run build


if($LASTEXITCODE -ne 0){

throw "Build failed"

}



npx tsx tools/architecture/run.ts



if($LASTEXITCODE -ne 0){

throw "Architecture validation failed"

}



Write-Host ""
Write-Host "MCK-SPATIAL-RENDER-001 COMPLETE"