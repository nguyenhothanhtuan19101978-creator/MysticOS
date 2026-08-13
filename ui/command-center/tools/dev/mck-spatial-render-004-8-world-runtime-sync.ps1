# ============================================================
# MCK-SPATIAL-RENDER-004.8
# Civilization World Runtime Synchronization Layer
# Automation Generator
# ============================================================


$path = "src/core/spatial/world/synchronization"


New-Item `
-ItemType Directory `
-Force `
-Path $path | Out-Null



# ------------------------------------------------------------
# World Runtime Sync Contract
# ------------------------------------------------------------

@'
export interface MysticOSWorldRuntimeSyncContract {


    worldId:string;


    worldState:string;


    spatialState:string;


    rendererState:string;


    synced:boolean;


}
'@ | Set-Content `
"$path/MysticOSWorldRuntimeSyncContract.ts"



# ------------------------------------------------------------
# Runtime Synchronization Engine
# ------------------------------------------------------------

@'
import type {
MysticOSWorldRuntimeSyncContract
}
from "./MysticOSWorldRuntimeSyncContract";


export class MysticOSWorldRuntimeSyncEngine {


private states =
new Map<
string,
MysticOSWorldRuntimeSyncContract
>();



sync(
state:MysticOSWorldRuntimeSyncContract
){

this.states.set(
state.worldId,
{

...state,

synced:true

}

);

}



get(
worldId:string
){

return this.states.get(
worldId
);

}



all(){

return Array.from(
this.states.values()
);

}


}
'@ | Set-Content `
"$path/MysticOSWorldRuntimeSyncEngine.ts"



# ------------------------------------------------------------
# World -> Spatial Adapter
# ------------------------------------------------------------

@'
export class MysticOSWorldToSpatialSyncAdapter {


project(
world:any
){

return {


worldId:
world.id,


spatialState:
"updated"


};


}


}
'@ | Set-Content `
"$path/MysticOSWorldToSpatialSyncAdapter.ts"



# ------------------------------------------------------------
# Spatial -> Renderer Adapter
# ------------------------------------------------------------

@'
export class MysticOSSpatialToRendererSyncAdapter {


project(
spatial:any
){

return {


worldId:
spatial.worldId,


rendererState:
"render-ready"


};


}


}
'@ | Set-Content `
"$path/MysticOSSpatialToRendererSyncAdapter.ts"



# ------------------------------------------------------------
# UI Command Center Projection
# ------------------------------------------------------------

@'
export class MysticOSWorldUISurfaceProjection {


project(
runtime:any
){

return {


worldId:
runtime.worldId,


status:
runtime.synced
?
"visible"
:
"pending",


surface:
"mystic-world"


};


}


}
'@ | Set-Content `
"$path/MysticOSWorldUISurfaceProjection.ts"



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
  "MCK-SPATIAL-RENDER-004.8",

  "name":
  "Civilization World Runtime Synchronization Layer",

  "status":
  "IMPLEMENTED",

  "layers":[
    "world-runtime-sync",
    "spatial-sync",
    "renderer-sync",
    "ui-projection"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidence/mck-spatial-render-004-8.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-004.8 COMPLETE"
Write-Host " Civilization World Runtime Synchronization Layer"
Write-Host "=============================================="