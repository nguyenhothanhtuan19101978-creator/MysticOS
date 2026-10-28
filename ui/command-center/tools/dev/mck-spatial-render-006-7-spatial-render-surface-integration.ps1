# ============================================================
# MCK-SPATIAL-RENDER-006.7
# Spatial Render Surface Integration
# Automation Generator
# ============================================================


$path = "src/core/spatial/reality/renderer/surface"


New-Item `
-ItemType Directory `
-Force `
-Path $path | Out-Null



# ------------------------------------------------------------
# Surface Contract
# ------------------------------------------------------------

@'
export interface MysticOSSpatialSurfaceContract {


    surfaceId:string;


    renderer:string;


    active:boolean;


}
'@ | Set-Content `
"$path/MysticOSSpatialSurfaceContract.ts"



# ------------------------------------------------------------
# Spatial Surface Runtime
# ------------------------------------------------------------

@'
import type {
MysticOSSpatialSurfaceContract
}
from "./MysticOSSpatialSurfaceContract";


export class MysticOSSpatialSurfaceRuntime {



private surfaces =
new Map<
string,
MysticOSSpatialSurfaceContract
>();



register(
surface:MysticOSSpatialSurfaceContract
){

this.surfaces.set(
surface.surfaceId,
surface
);

}



resolve(
id:string
){

return this.surfaces.get(
id
);

}



all(){

return Array.from(
this.surfaces.values()
);

}


}
'@ | Set-Content `
"$path/MysticOSSpatialSurfaceRuntime.ts"



# ------------------------------------------------------------
# Render Frame Surface Adapter
# ------------------------------------------------------------

@'
export class MysticOSRenderFrameSurfaceAdapter {



adapt(
frame:any
){

return {


frameId:
frame.frameId,


surface:
"mysticos-spatial-surface",


ready:true


};


}


}
'@ | Set-Content `
"$path/MysticOSRenderFrameSurfaceAdapter.ts"



# ------------------------------------------------------------
# Temple Surface Bridge
# ------------------------------------------------------------

@'
export class MysticOSTempleSpatialSurfaceBridge {



connect(
surface:any,
temple:any
){

return {


surface:
surface.surfaceId,


temple:
temple.templeId,


state:
"temple-surface-connected"


};


}


}
'@ | Set-Content `
"$path/MysticOSTempleSpatialSurfaceBridge.ts"



# ------------------------------------------------------------
# Face Shell Surface Adapter
# ------------------------------------------------------------

@'
export class MysticOSFaceSpatialSurfaceAdapter {



attach(
face:any,
surface:any
){

return {


face:
face.id,


surface:
surface.surfaceId,


connected:true


};


}


}
'@ | Set-Content `
"$path/MysticOSFaceSpatialSurfaceAdapter.ts"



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
  "MCK-SPATIAL-RENDER-006.7",

  "name":
  "Spatial Render Surface Integration",

  "status":
  "IMPLEMENTED",

  "layers":[
    "surface-runtime",
    "frame-adapter",
    "temple-bridge",
    "face-bridge"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidence/mck-spatial-render-006-7.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-006.7 COMPLETE"
Write-Host " Spatial Render Surface Integration"
Write-Host "=============================================="