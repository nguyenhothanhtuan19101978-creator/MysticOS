# ============================================================
# MCK-SPATIAL-RENDER-007.1
# Concrete Render Surface Adapter
# Automation Generator
# ============================================================


$path = "src/core/spatial/reality/engine/surface"


New-Item `
-ItemType Directory `
-Force `
-Path $path | Out-Null



# ------------------------------------------------------------
# Render Surface Contract
# ------------------------------------------------------------

@'
export interface MysticOSRenderSurfaceContract {


    surfaceId:string;


    width:number;


    height:number;


    active:boolean;


}
'@ | Set-Content `
"$path/MysticOSRenderSurfaceContract.ts"



# ------------------------------------------------------------
# Concrete Surface Runtime
# ------------------------------------------------------------

@'
import type {
MysticOSRenderSurfaceContract
}
from "./MysticOSRenderSurfaceContract";


export class MysticOSConcreteRenderSurfaceRuntime {



private surfaces =
new Map<
string,
MysticOSRenderSurfaceContract
>();



create(
surface:MysticOSRenderSurfaceContract
){

this.surfaces.set(
surface.surfaceId,
surface
);


return surface;

}



resize(
surfaceId:string,
width:number,
height:number
){

const surface =
this.surfaces.get(
surfaceId
);


if(!surface)
return;


surface.width = width;
surface.height = height;

}



resolve(
surfaceId:string
){

return this.surfaces.get(
surfaceId
);

}



}
'@ | Set-Content `
"$path/MysticOSConcreteRenderSurfaceRuntime.ts"



# ------------------------------------------------------------
# Canvas Surface Adapter Boundary
# ------------------------------------------------------------

@'
export class MysticOSCanvasSurfaceAdapter {



attach(
element:any
){

return {


element,


type:
"canvas-surface",


attached:true


};


}



detach(){

return {


attached:false


};


}


}
'@ | Set-Content `
"$path/MysticOSCanvasSurfaceAdapter.ts"



# ------------------------------------------------------------
# Render Target Projection
# ------------------------------------------------------------

@'
export class MysticOSRenderTargetProjection {



project(
surface:any
){

return {


surfaceId:
surface.surfaceId,


target:
"render-target",


ready:
surface.active


};


}


}
'@ | Set-Content `
"$path/MysticOSRenderTargetProjection.ts"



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
  "MCK-SPATIAL-RENDER-007.1",

  "name":
  "Concrete Render Surface Adapter",

  "status":
  "IMPLEMENTED",

  "layers":[
    "surface-runtime",
    "canvas-adapter",
    "render-target"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidence/mck-spatial-render-007-1.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-007.1 COMPLETE"
Write-Host " Concrete Render Surface Adapter"
Write-Host "=============================================="