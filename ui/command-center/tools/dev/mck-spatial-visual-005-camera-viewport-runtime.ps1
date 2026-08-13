$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-VISUAL-005 ==="
Write-Host "Spatial Camera & Viewport Runtime"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/reality-canvas/camera",
"src/ui/mystic-space/reality-canvas/camera/runtime",
"src/ui/mystic-space/reality-canvas/camera/contracts",
"src/ui/mystic-space/reality-canvas/camera/controllers",
"src/ui/mystic-space/reality-canvas/camera/tests",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/6] Camera Contract"



@'
export interface SpatialCameraState {


position:{
x:number;
y:number;
z:number;
};


rotation:{
x:number;
y:number;
z:number;
};


zoom:number;


viewport:{
width:number;
height:number;
};


timestamp:number;


}
'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/camera/contracts/SpatialCameraState.ts"



Write-Host "[2/6] Camera Descriptor"



@'
export interface SpatialCameraDescriptor {


initialX:number;


initialY:number;


initialZ:number;


zoom:number;


}
'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/camera/contracts/SpatialCameraDescriptor.ts"



Write-Host "[3/6] Camera Runtime"



@'
import type {
SpatialCameraDescriptor
}
from "../contracts/SpatialCameraDescriptor";


export class SpatialCameraRuntime {


create(
camera:SpatialCameraDescriptor
){


return {


position:{


x:camera.initialX,


y:camera.initialY,


z:camera.initialZ


},


rotation:{


x:0,


y:0,


z:0


},


zoom:
camera.zoom,


viewport:{


width:
window.innerWidth,


height:
window.innerHeight


},


timestamp:
Date.now()


};


}


}
'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/camera/runtime/SpatialCameraRuntime.ts"



Write-Host "[4/6] Viewport Controller"



@'
export class SpatialViewportController {


resize(){


return {


width:
window.innerWidth,


height:
window.innerHeight,


timestamp:
Date.now()


};


}


}
'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/camera/controllers/SpatialViewportController.ts"



Write-Host "[5/6] Export"



@'
export {
SpatialCameraRuntime
}
from "./runtime/SpatialCameraRuntime";


export {
SpatialViewportController
}
from "./controllers/SpatialViewportController";

'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/camera/index.ts"



Write-Host "[6/6] Evidence"



@"
{
 "mck":"MCK-SPATIAL-VISUAL-005",
 "name":"Spatial Camera & Viewport Runtime",
 "status":"implemented",
 "layer":"spatial-view-runtime"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-visual-005.json"



Write-Host ""
Write-Host "=== VALIDATION ==="


npx tsc --noEmit

npm run build

npx tsx tools/architecture/run.ts


Write-Host ""
Write-Host "MCK-SPATIAL-VISUAL-005 COMPLETE"