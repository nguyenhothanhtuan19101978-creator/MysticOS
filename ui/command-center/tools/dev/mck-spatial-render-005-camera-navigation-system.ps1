$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-005 ==="
Write-Host "Reality Camera Navigation System"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/render3d/camera",
"src/ui/mystic-space/render3d/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/7] Camera Contract"



@'
export type RealityCameraMode =

    | "temple"
    | "explore"
    | "command";



export interface RealityCameraState {

    mode:RealityCameraMode;

    position:[

        number,

        number,

        number

    ];

    target:[

        number,

        number,

        number

    ];

}
'@ | Set-Content `
"src/ui/mystic-space/render3d/contracts/RealityCameraState.ts"



Write-Host "[2/7] Camera Runtime"



@'
import type {

RealityCameraState

} from "../contracts/RealityCameraState";



export class RealityCameraRuntime {


private state:RealityCameraState={


mode:"temple",


position:[

0,

4,

8

],


target:[

0,

0,

0

]


};



getState(){

return this.state;

}



setMode(

mode:RealityCameraState["mode"]

){

this.state.mode=mode;

}


}
'@ | Set-Content `
"src/ui/mystic-space/render3d/camera/RealityCameraRuntime.ts"



Write-Host "[3/7] Camera Controller"



@'
import {

OrbitControls

} from "@react-three/drei";



export function MysticRealityCameraController(){


return (

<OrbitControls

enableDamping

dampingFactor={0.08}

minDistance={3}

maxDistance={30}

/>

);


}
'@ | Set-Content `
"src/ui/mystic-space/render3d/camera/MysticRealityCameraController.tsx"



Write-Host "[4/7] Export"



@'
export {

RealityCameraRuntime

}

from "./camera/RealityCameraRuntime";


export {

MysticRealityCameraController

}

from "./camera/MysticRealityCameraController";
'@ | Set-Content `
"src/ui/mystic-space/render3d/index.ts"



Write-Host "[5/7] Evidence"



@"
{
 "mck":"MCK-SPATIAL-RENDER-005",
 "name":"Reality Camera Navigation System",
 "status":"implemented",
 "layer":"camera-navigation-runtime"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-render-005.json"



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

throw "Architecture failed"

}



Write-Host ""
Write-Host "MCK-SPATIAL-RENDER-005 COMPLETE"