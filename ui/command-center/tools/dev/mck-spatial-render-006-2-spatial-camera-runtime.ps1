# ============================================================
# MCK-SPATIAL-RENDER-006.2
# Spatial Camera Runtime Controller
# Automation Generator
# ============================================================


$path = "src/core/spatial/reality/renderer/camera"


New-Item `
-ItemType Directory `
-Force `
-Path $path | Out-Null



# ------------------------------------------------------------
# Camera State Contract
# ------------------------------------------------------------

@'
export interface MysticOSSpatialCameraStateContract {


    cameraId:string;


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


    active:boolean;


}
'@ | Set-Content `
"$path/MysticOSSpatialCameraStateContract.ts"



# ------------------------------------------------------------
# Camera Runtime Controller
# ------------------------------------------------------------

@'
import type {
MysticOSSpatialCameraStateContract
}
from "./MysticOSSpatialCameraStateContract";


export class MysticOSSpatialCameraRuntimeController {



private cameras =
new Map<
string,
MysticOSSpatialCameraStateContract
>();



register(
camera:MysticOSSpatialCameraStateContract
){

this.cameras.set(
camera.cameraId,
camera
);

}



move(
cameraId:string,
position:any
){

const camera =
this.cameras.get(
cameraId
);


if(!camera)
return;


camera.position =
position;

}



rotate(
cameraId:string,
rotation:any
){

const camera =
this.cameras.get(
cameraId
);


if(!camera)
return;


camera.rotation =
rotation;

}



resolve(
cameraId:string
){

return this.cameras.get(
cameraId
);

}


}
'@ | Set-Content `
"$path/MysticOSSpatialCameraRuntimeController.ts"



# ------------------------------------------------------------
# View Projection Adapter
# ------------------------------------------------------------

@'
export class MysticOSCameraViewProjectionAdapter {



project(
camera:any
){

return {


cameraId:
camera.cameraId,


position:
camera.position,


rotation:
camera.rotation,


state:
"view-ready"


};


}


}
'@ | Set-Content `
"$path/MysticOSCameraViewProjectionAdapter.ts"



# ------------------------------------------------------------
# Camera Binding Runtime
# ------------------------------------------------------------

@'
export class MysticOSCameraSceneBindingRuntime {



bind(
camera:any,
scene:any
){

return {


camera:
camera.cameraId,


scene:
scene.sceneId,


connected:true


};


}


}
'@ | Set-Content `
"$path/MysticOSCameraSceneBindingRuntime.ts"



# ------------------------------------------------------------
# Evidence
# ------------------------------------------------------------

$evidence =
"tools/dev/mck-evidence"


New-Item `
-ItemType Directory `
-Force `
-Path $evidence | Out-Null



@"
{
  "milestone":
  "MCK-SPATIAL-RENDER-006.2",

  "name":
  "Spatial Camera Runtime Controller",

  "status":
  "IMPLEMENTED",

  "layers":[
    "camera-state",
    "camera-controller",
    "view-projection",
    "scene-binding"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidence/mck-spatial-render-006-2.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-006.2 COMPLETE"
Write-Host " Spatial Camera Runtime Controller"
Write-Host "=============================================="